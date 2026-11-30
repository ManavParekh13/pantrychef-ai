import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { dataStore } from '../services/dataStore';

export const getFavorites = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const favorites = dataStore.getFavorites(userId);
    return res.json({ favorites, count: favorites.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve favorites.' });
  }
};

export const toggleFavorite = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { recipeId } = req.body;

    if (!recipeId) {
      return res.status(400).json({ error: 'recipeId is required.' });
    }

    const result = dataStore.toggleFavorite(userId, recipeId);
    return res.json({
      message: result.isFavorite ? 'Recipe added to favorites.' : 'Recipe removed from favorites.',
      isFavorite: result.isFavorite
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to toggle favorite status.' });
  }
};
