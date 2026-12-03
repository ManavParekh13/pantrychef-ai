import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { SustainabilityService } from '../services/sustainabilityService';
import { repo } from '../repositories';

export const getImpactMetrics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const metrics = await SustainabilityService.getImpactMetrics(userId);
    return res.json(metrics);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve sustainability metrics.' });
  }
};

export const logCookedMeal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { recipeId, ingredientsUsed } = req.body;

    if (!recipeId) {
      return res.status(400).json({ error: 'recipeId is required.' });
    }

    if (!(await repo.getRecipeById(recipeId))) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    const log = await SustainabilityService.logCookedMeal(userId, recipeId, Array.isArray(ingredientsUsed) ? ingredientsUsed.filter((i: unknown) => typeof i === 'string') : []);
    const updatedMetrics = await SustainabilityService.getImpactMetrics(userId);

    return res.status(201).json({
      message: 'Great job! Cooked meal logged and sustainability impact updated.',
      log,
      updatedMetrics
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to log cooked meal.' });
  }
};
