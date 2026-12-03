import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo } from '../repositories';

export const getFavorites = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const favorites = await repo.getFavorites(userId);
    return res.json({ favorites, count: favorites.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve favorites.' });
  }
};

export const toggleFavorite = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { recipeId } = req.body;

    if (!recipeId) {
      return res.status(400).json({ error: 'recipeId is required.' });
    }

    if (!(await repo.getRecipeById(recipeId))) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    const result = await repo.toggleFavorite(userId, recipeId);
    return res.json({
      message: result.isFavorite ? 'Recipe added to favorites.' : 'Recipe removed from favorites.',
      isFavorite: result.isFavorite
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to toggle favorite status.' });
  }
};
