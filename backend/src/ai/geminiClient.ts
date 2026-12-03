import axios from 'axios';

export type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';
export const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 20000;

/**
 * The single boundary to the Gemini API. Tests replace `geminiClient.generateJson`
 * with node:test's mock.method, so no network call is ever made in CI.
 */
export const geminiClient = {
  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  },

  model(): string {
    return process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  },

  /** Sends the parts and returns the parsed JSON body of the model's reply. */
  async generateJson(parts: GeminiPart[], opts: { timeoutMs?: number; temperature?: number } = {}): Promise<unknown> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model())}:generateContent`;
    const response = await axios.post(
      url,
      {
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: opts.temperature ?? 0.4 }
      },
      { headers: { 'x-goog-api-key': apiKey }, timeout: opts.timeoutMs ?? GEMINI_TIMEOUT_MS }
    );

    const text: string | undefined = response.data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? '')
      .join('');
    if (!text) throw new Error('Empty response from Gemini');
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());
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
