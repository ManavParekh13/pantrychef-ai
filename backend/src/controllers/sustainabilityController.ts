import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { SustainabilityService } from '../services/sustainabilityService';

export const getImpactMetrics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const metrics = SustainabilityService.getImpactMetrics(userId);
    return res.json(metrics);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve sustainability metrics.' });
  }
};

export const logCookedMeal = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { recipeId, ingredientsUsed } = req.body;

    if (!recipeId) {
      return res.status(400).json({ error: 'recipeId is required.' });
    }

    const log = SustainabilityService.logCookedMeal(userId, recipeId, ingredientsUsed || []);
    const updatedMetrics = SustainabilityService.getImpactMetrics(userId);

    return res.status(201).json({
      message: 'Great job! Cooked meal logged and sustainability impact updated.',
      log,
      updatedMetrics
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to log cooked meal.' });
  }
};
