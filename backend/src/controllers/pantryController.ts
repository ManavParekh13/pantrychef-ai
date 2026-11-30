import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { dataStore } from '../services/dataStore';

export const getPantry = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { search, category, status } = req.query;

    let items = dataStore.getPantry(userId);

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
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { ingredientName, quantity, unit, category, expiryDate, brand, notes } = req.body;

    if (!ingredientName || !quantity || !unit) {
      return res.status(400).json({ error: 'Ingredient name, quantity, and unit are required.' });
    }

    const effectiveExpiry = expiryDate ? new Date(expiryDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const newItem = dataStore.addPantryItem(userId, {
      ingredientName,
      quantity: Number(quantity),
      unit,
      category: category || 'Other',
      expiryDate: effectiveExpiry,
      brand: brand || '',
      notes: notes || '',
      status: 'Fresh'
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
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { id } = req.params;

    const updated = dataStore.updatePantryItem(userId, id, req.body);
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
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { id } = req.params;

    const success = dataStore.deletePantryItem(userId, id);
    if (!success) {
      return res.status(404).json({ error: 'Pantry item not found.' });
    }

    return res.json({ message: 'Ingredient removed from pantry.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete ingredient.' });
  }
};

export const scanImage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Simulated AI Fridge & Grocery Vision Scanner
    const detectedIngredients = [
      { name: 'Tomatoes', quantity: 3, unit: 'pcs', category: 'Vegetables', confidence: 0.96, expiryDays: 3 },
      { name: 'Cucumber', quantity: 2, unit: 'pcs', category: 'Vegetables', confidence: 0.92, expiryDays: 5 },
      { name: 'Greek Yogurt', quantity: 400, unit: 'g', category: 'Dairy', confidence: 0.89, expiryDays: 4 },
      { name: 'Coriander (Cilantro)', quantity: 1, unit: 'bunch', category: 'Vegetables', confidence: 0.94, expiryDays: 2 },
      { name: 'Green Bell Pepper', quantity: 2, unit: 'pcs', category: 'Vegetables', confidence: 0.91, expiryDays: 6 }
    ];

    return res.json({
      message: 'Vision AI scanned image successfully.',
      detectedCount: detectedIngredients.length,
      detectedIngredients
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Image analysis failed.' });
  }
};
