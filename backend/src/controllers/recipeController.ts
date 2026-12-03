import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo } from '../repositories';
import { DEFAULT_PREFERENCES } from '../repositories/seedData';
import { aiService } from '../ai/aiService';
import { youtubeService } from '../services/youtubeService';
import { RecommendationEngine } from '../services/recommendationEngine';

export const getAllRecipes = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { search, cuisine, difficulty, maxTime } = req.query;

    let recipes = await repo.getRecipes(userId);
    const favoriteIds = userId ? await repo.getFavoriteIds(userId) : new Set<string>();

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      recipes = recipes.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (cuisine && typeof cuisine === 'string' && cuisine !== 'All') {
      recipes = recipes.filter(r => r.cuisine.toLowerCase() === cuisine.toLowerCase());
    }

    if (difficulty && typeof difficulty === 'string' && difficulty !== 'All') {
      recipes = recipes.filter(r => r.difficulty.toLowerCase() === difficulty.toLowerCase());
    }

    if (maxTime && !isNaN(Number(maxTime))) {
      recipes = recipes.filter(r => r.prepTime + r.cookTime <= Number(maxTime));
    }

    // Attach favorites flag
    const mapped = recipes.map(r => ({
      ...r,
      isFavorite: favoriteIds.has(r.id)
    }));

    return res.json({ recipes: mapped, count: mapped.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve recipes.' });
  }
};

export const getRecipeById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const requestedServings = req.query.servings ? Number(req.query.servings) : undefined;

    const recipe = await repo.getRecipeById(id);
    if (!recipe || (recipe.ownerId && recipe.ownerId !== userId)) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }

    const [pantryItems, preferences, favoriteIds] = userId
      ? await Promise.all([repo.getPantry(userId), repo.getPreferences(userId), repo.getFavoriteIds(userId)])
      : [[], DEFAULT_PREFERENCES, new Set<string>()];
    const isFav = favoriteIds.has(recipe.id);

    // Calculate live 10-factor score
    const scoreResult = RecommendationEngine.scoreRecipe(recipe, pantryItems, {}, preferences, isFav);

    // Scale ingredient quantities dynamically if requested servings differ from base
    const baseServings = recipe.servings || 2;
    const scaleFactor = requestedServings && requestedServings > 0 ? requestedServings / baseServings : 1;

    const scaledIngredients = recipe.ingredients.map(ing => {
      const isPantryMatch = scoreResult.pantryIngredientsUsed.includes(ing.name);
      return {
        ...ing,
        quantity: parseFloat((ing.quantity * scaleFactor).toFixed(1)),
        isPantryMatch
      };
    });

    const fromPantry = scaledIngredients.filter(i => i.isPantryMatch);
    const needToBuy = scaledIngredients.filter(i => !i.isPantryMatch);

    // Fetch YouTube tutorial videos for this recipe
    const tutorialVideos = await youtubeService.searchRecipeVideos(recipe.title);

    return res.json({
      recipe: {
        ...recipe,
        servings: requestedServings || baseServings,
        ingredients: scaledIngredients
      },
      pantryBreakdown: {
        fromPantry,
        needToBuy,
        pantryMatchPercentage: scoreResult.score,
        tier: scoreResult.tier,
        matchReasons: scoreResult.matchReasons,
        expiringIngredientsUsed: scoreResult.expiringIngredientsUsed
      },
      nutritionDisclaimer: 'Estimated nutrition per serving. Nutrition values are approximate and may vary based on ingredients and quantities.',
      isFavorite: isFav,
      tutorialVideos
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve recipe details.' });
  }
};

export const generateAIRecipe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const requirements = req.body || {};
    const preferences = await repo.getPreferences(userId);

    const result = await aiService.generateRecipe(
      requirements,
      requirements.allergies || preferences.allergies,
      requirements.dietaryRestrictions || preferences.diet
    );

    // Save recipe to repository
    await repo.addRecipe(result.recipe, userId);

    return res.status(201).json({
      message: 'AI recipe synthesized successfully.',
      recipe: result.recipe,
      warnings: result.warnings
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'AI recipe generation failed.' });
  }
};
