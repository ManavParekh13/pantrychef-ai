import axios from 'axios';

export type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

/** Tried in order; the next one is used when a model is overloaded, rate-limited or times out. */
export const DEFAULT_GEMINI_MODELS = 'gemini-3.5-flash,gemini-3.5-flash-lite';
export const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 20000;

/** Overload, rate limit, server error or timeout: worth trying the next model. */
const isRetriable = (err: unknown) =>
  axios.isAxiosError(err) &&
  (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT' || [429, 500, 502, 503, 504].includes(err.response?.status ?? 0));

/**
 * The single boundary to the Gemini API. Tests replace `geminiClient.generateJson`
 * with node:test's mock.method, so no network call is ever made in CI.
 */
export const geminiClient = {
  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  },

  /** GEMINI_MODEL may be one model or a comma-separated fallback list. */
  models(): string[] {
    return (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODELS).split(',').map(m => m.trim()).filter(Boolean);
  },

  model(): string {
    return this.models()[0];
  },

  /** Sends the parts and returns the parsed JSON body of the first model that answers. */
  async generateJson(parts: GeminiPart[], opts: { timeoutMs?: number; temperature?: number } = {}): Promise<unknown> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

    let lastError: unknown;
    for (const model of this.models()) {
      try {
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            contents: [{ role: 'user', parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: opts.temperature ?? 0.4 }
          },
          { headers: { 'x-goog-api-key': apiKey }, timeout: opts.timeoutMs ?? GEMINI_TIMEOUT_MS }
        );
        const text: string | undefined = response.data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? '')
          .join('');
        if (!text) throw new Error(`Empty response from ${model}`);
        return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());
      } catch (err) {
        lastError = err;
        if (!isRetriable(err)) throw err;
        console.warn(`[ai] ${model} unavailable (${describeAiError(err)}), trying next model`);
      }
    }
    throw lastError;
  }
};

/** Describes an error without leaking the API key or request body into logs. */
export const describeAiError = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED') return 'timed out';
    return `HTTP ${err.response?.status ?? 'error'}${err.response?.data?.error?.message ? `: ${err.response.data.error.message}` : ''}`;
  }
  return err instanceof Error ? err.message : String(err);
};
