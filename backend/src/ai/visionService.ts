import { geminiClient, describeAiError } from './geminiClient';
import { scanResultSchema, ScanResult } from './recipeSchema';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
/** Kept under Vercel's 4.5 MB request body limit. */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export class VisionNotConfiguredError extends Error {
  constructor() {
    super('Image scanning is not configured on this server (GEMINI_API_KEY is missing).');
  }
}

export class VisionFailedError extends Error {}

const PROMPT = `Identify the distinct food ingredients visible in this photo of a fridge, pantry shelf, groceries or a grocery receipt.
For each ingredient give: name (common English name, singular or plural as usual), quantity (best estimate),
unit (pcs, g, kg, ml, l, bunch, pack, bottle), category (Vegetables, Fruits, Dairy, Grains, Pulses, Spices, Meat, Pantry Staples, Frozen, Other),
confidence between 0 and 1 that the item is really present, and expiryDays (typical days left for that fresh item).
Ignore non-food objects. If no food is visible, return an empty list.
Reply with JSON only: {"ingredients":[{"name":string,"quantity":number,"unit":string,"category":string,"confidence":number,"expiryDays":number}]}`;

export const visionService = {
  async detectIngredients(image: Buffer, mimeType: string): Promise<ScanResult['ingredients']> {
    if (!geminiClient.isConfigured()) throw new VisionNotConfiguredError();

    let raw: unknown;
    try {
      raw = await geminiClient.generateJson(
        [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data: image.toString('base64') } }],
        { temperature: 0.1 }
      );
    } catch (err) {
      throw new VisionFailedError(`Vision model request failed (${describeAiError(err)})`);
    }

    const parsed = scanResultSchema.safeParse(raw);
    if (!parsed.success) throw new VisionFailedError('Vision model returned an unexpected format');

    // Merge duplicates and sort by confidence so the likeliest items come first.
    const byName = new Map<string, ScanResult['ingredients'][number]>();
    for (const item of parsed.data.ingredients) {
      const key = item.name.toLowerCase();
      const prev = byName.get(key);
      if (!prev || item.confidence > prev.confidence) byName.set(key, item);
    }
    return Array.from(byName.values()).sort((a, b) => b.confidence - a.confidence);
  }
};
