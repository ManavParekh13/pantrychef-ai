import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo, pickGroceryUpdate } from '../repositories';

export const getGrocery = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const items = await repo.getGrocery(userId);

    // Group items by category
    const categorized: Record<string, typeof items> = {};
    let totalEstimatedCost = 0;
    let completedCount = 0;

    items.forEach(i => {
      if (!categorized[i.category]) {
        categorized[i.category] = [];
      }
      categorized[i.category].push(i);
      totalEstimatedCost += (i.estimatedPrice || 30);
      if (i.completed) completedCount++;
    });

    return res.json({
      items,
      categorized,
      summary: {
        totalItems: items.length,
        completedCount,
        pendingCount: items.length - completedCount,
        totalEstimatedCost
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch grocery list.' });
  }
};

export const addGroceryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { ingredientName, quantity, unit, category, estimatedPrice, recipeSource } = req.body;

    if (typeof ingredientName !== 'string' || !ingredientName.trim()) {
      return res.status(400).json({ error: 'Ingredient name is required.' });
    }

    const newItem = await repo.addGroceryItem(userId, {
      ingredientName: ingredientName.trim(),
      quantity: Number(quantity) || 1,
      unit: unit || 'unit',
      category: category || 'Other',
      estimatedPrice: estimatedPrice ? Number(estimatedPrice) : 35,
      recipeSource: recipeSource || 'Manual Entry'
    });

    return res.status(201).json({
      message: 'Item added to grocery list.',
      item: newItem
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to add grocery item.' });
  }
};

export const updateGroceryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const updated = await repo.updateGroceryItem(userId, id, pickGroceryUpdate(req.body));
    if (!updated) {
      return res.status(404).json({ error: 'Grocery item not found.' });
    }

    return res.json({
      message: 'Grocery item updated.',
      item: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update grocery item.' });
  }
};

export const deleteGroceryItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const success = await repo.deleteGroceryItem(userId, id);
    if (!success) {
      return res.status(404).json({ error: 'Grocery item not found.' });
    }

    return res.json({ message: 'Grocery item deleted.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete grocery item.' });
  }
};

export const importFromRecipe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { recipeId, missingIngredients } = req.body;

    const recipe = await repo.getRecipeById(recipeId);
    const recipeTitle = recipe?.title || 'Selected Recipe';

    const added: any[] = [];
    if (Array.isArray(missingIngredients)) {
      for (const ingName of missingIngredients.filter((n: unknown) => typeof n === 'string' && n.trim())) {
        const item = await repo.addGroceryItem(userId, {
          ingredientName: ingName,
          quantity: 1,
          unit: 'unit',
          category: 'Pantry Staples',
          estimatedPrice: 40,
          recipeSource: recipeTitle
        });
        added.push(item);
      }
    }

    return res.status(201).json({
      message: `Added ${added.length} missing ingredients to your grocery list.`,
      items: added
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to import ingredients to grocery list.' });
  }
};

export const optimizeGroceryList = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const items = await repo.getGrocery(userId);

    // Consolidate duplicate ingredients by name
    const itemMap = new Map<string, typeof items[0]>();

    items.forEach(item => {
      const key = item.ingredientName.trim().toLowerCase();
      if (itemMap.has(key)) {
        const existing = itemMap.get(key)!;
        existing.quantity += item.quantity;
        existing.recipeSource = `${existing.recipeSource}, ${item.recipeSource}`;
      } else {
        itemMap.set(key, { ...item });
      }
    });

    const optimized = Array.from(itemMap.values());
    const totalEstimated = optimized.reduce((acc, i) => acc + (i.estimatedPrice || 35), 0);

    return res.json({
      message: 'Grocery list consolidated and optimized for bulk savings.',
      optimizedItems: optimized,
      totalCost: totalEstimated,
      tips: [
        'Merged common ingredients across upcoming meals to reduce duplicate shopping trips.',
        'Prioritized versatile pantry staples (garlic, herbs, curd) that enhance multiple recipes.'
      ]
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to optimize grocery list.' });
  }
};
