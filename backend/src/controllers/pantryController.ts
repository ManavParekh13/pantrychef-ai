import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo, pickPantryUpdate } from '../repositories';
import { visionService, ALLOWED_IMAGE_TYPES, VisionNotConfiguredError, VisionFailedError } from '../ai/visionService';
import { geminiClient } from '../ai/geminiClient';

export const getPantry = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { search, category, status } = req.query;

    let items = await repo.getPantry(userId);

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      items = items.filter(i => 
        i.ingredientName.toLowerCase().includes(q) || 
        i.category.toLowerCase().includes(q) ||
        (i.notes && i.notes.toLowerCase().includes(q))
      );
    }

    if (category && typeof category === 'string' && category !== 'All') {
      items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
    }

    if (status && typeof status === 'string' && status !== 'All') {
      items = items.filter(i => i.status.toLowerCase() === status.toLowerCase());
    }

    // Sort: Expiring Soon / Expired first, then by expiry date
    items.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

    // Summary statistics
    const categoriesCount: Record<string, number> = {};
    items.forEach(i => {
      categoriesCount[i.category] = (categoriesCount[i.category] || 0) + 1;
    });

    const expiringSoonCount = items.filter(i => i.status === 'Expiring Soon').length;
    const expiredCount = items.filter(i => i.status === 'Expired').length;

    return res.json({
      items,
      summary: {
        totalIngredients: items.length,
        expiringSoonCount,
        expiredCount,
        categoriesCount
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch pantry items.' });
  }
};

export const addPantryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { ingredientName, quantity, unit, category, expiryDate, brand, notes } = req.body;

    const qty = Number(quantity);
    if (typeof ingredientName !== 'string' || !ingredientName.trim() || !Number.isFinite(qty) || qty <= 0 || !unit) {
      return res.status(400).json({ error: 'Ingredient name, a positive quantity, and unit are required.' });
    }

    const effectiveExpiry = expiryDate ? new Date(expiryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    if (isNaN(effectiveExpiry.getTime())) {
      return res.status(400).json({ error: 'expiryDate must be a valid date.' });
    }

    const newItem = await repo.addPantryItem(userId, {
      ingredientName: ingredientName.trim(),
      quantity: qty,
      unit: String(unit),
      category: category || 'Other',
      expiryDate: effectiveExpiry,
      brand: brand || '',
      notes: notes || ''
    });

    return res.status(201).json({
      message: 'Ingredient added to pantry.',
      item: newItem
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to add ingredient.' });
  }
};

export const updatePantryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const updated = await repo.updatePantryItem(userId, id, pickPantryUpdate(req.body));
    if (!updated) {
      return res.status(404).json({ error: 'Pantry item not found.' });
    }

    return res.json({
      message: 'Ingredient updated.',
      item: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update ingredient.' });
  }
};

export const deletePantryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const success = await repo.deletePantryItem(userId, id);
    if (!success) {
      return res.status(404).json({ error: 'Pantry item not found.' });
    }

    return res.json({ message: 'Ingredient removed from pantry.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete ingredient.' });
  }
};

/** Detects the real image type from its first bytes instead of trusting the upload's header. */
export const sniffImageType = (buf: Buffer): string | null => {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
};

/**
 * Sends the uploaded photo to the vision model and returns what it detected.
 * Nothing is added to the pantry here: the client shows the list and the user
 * confirms which items to add.
 */
export const scanImage = async (req: AuthenticatedRequest, res: Response) => {
  const file = (req as AuthenticatedRequest & { file?: Express.Multer.File }).file;
  if (!file) {
    return res.status(400).json({ error: 'Attach a photo in the "image" field.' });
  }
  const mimeType = sniffImageType(file.buffer);
  if (!mimeType || !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(mimeType)) {
    return res.status(415).json({ error: 'Only JPEG, PNG or WebP images are supported.' });
  }

  try {
    const detectedIngredients = await visionService.detectIngredients(file.buffer, mimeType);
    return res.json({
      message: detectedIngredients.length ? 'Review the detected items before adding them.' : 'No food items were recognised in this photo.',
      model: geminiClient.model(),
      detectedCount: detectedIngredients.length,
      detectedIngredients
    });
  } catch (err) {
    if (err instanceof VisionNotConfiguredError) {
      return res.status(503).json({ error: err.message, code: 'VISION_NOT_CONFIGURED' });
    }
    if (err instanceof VisionFailedError) {
      console.warn(`[scan] ${err.message}`);
      return res.status(502).json({ error: 'The image could not be analysed right now. Please try again.', code: 'VISION_FAILED' });
    }
    return res.status(500).json({ error: 'Image analysis failed.' });
  }
};
