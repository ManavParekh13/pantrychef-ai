import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { RecommendationEngine } from '../services/recommendationEngine';
import { aiService } from '../ai/aiService';
import { dataStore } from '../services/dataStore';

export const getRecommendations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const requirements = req.body || {};

    const recommendations = RecommendationEngine.getRecommendations(userId, requirements);

    // If no high matches exist, or if creative mode is requested, synthesize an AI recipe tailored to user's pantry
    if (recommendations.highMatches.length === 0 || requirements.forceCreativeAI) {
      const pantryItems = dataStore.getPantry(userId);
      const availableNames = pantryItems.map(p => p.ingredientName);
      const prefs = dataStore.getPreferences(userId);

      const aiResponse = await aiService.generateRecipe(
        {
          ...requirements,
          availableIngredients: availableNames.slice(0, 5)
        },
        prefs.allergies,
        prefs.diet
      );

      // Save generated recipe to local store
      dataStore.addRecipe(aiResponse.recipe);

      const aiScored = RecommendationEngine.scoreRecipe(
        aiResponse.recipe,
        pantryItems,
        requirements,
        prefs
      );

      recommendations.creativeFallbacks.unshift({
        ...aiScored,
        tier: 'CREATIVE_FALLBACK',
        matchReasons: [
          '⚡ Freshly synthesized by AI from your exact available pantry ingredients',
          ...aiScored.matchReasons
        ]
      });
      recommendations.allRecommendations.unshift(recommendations.creativeFallbacks[0]);
    }

    return res.json({
      summary: {
        totalRecommendations: recommendations.allRecommendations.length,
        highMatchCount: recommendations.highMatches.length,
        partialMatchCount: recommendations.partialMatches.length,
        creativeFallbackCount: recommendations.creativeFallbacks.length
      },
      ...recommendations
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to generate recipe recommendations.' });
  }
};
