import { dataStore } from './dataStore';
import { RecipeModel, RecommendationResult, CookingRequirements, DietaryPreferences, RecommendationTier } from '../types';

export class RecommendationEngine {
  /**
   * 10-Factor Explainable Recommendation Scoring Algorithm
   * Scores recipes from 0 to 100 based on pantry inventory, expiry urgency,
   * dietary safety, allergies, time, budget, skill, cuisine, macros, and user history.
   */
  public static scoreRecipe(
    recipe: RecipeModel,
    pantryItems: ReturnType<typeof dataStore.getPantry>,
    requirements: CookingRequirements,
    userPreferences: DietaryPreferences,
    isFavorite: boolean = false
  ): RecommendationResult {
    const pantryMap = new Map<string, typeof pantryItems[0]>();
    pantryItems.forEach(item => {
      pantryMap.set(item.ingredientName.toLowerCase(), item);
      // Also map partial/common names
      const simplified = item.ingredientName.toLowerCase().split('(')[0].trim();
      pantryMap.set(simplified, item);
    });

    const usedPantryIngredients: string[] = [];
    const missingIngredients: string[] = [];
    const expiringIngredientsUsed: string[] = [];

    // 1. Pantry Match Factor (Weight: 35%)
    let requiredCount = 0;
    let matchedCount = 0;

    recipe.ingredients.forEach(ing => {
      if (ing.optional) return;
      requiredCount++;
      const ingNameLower = ing.name.toLowerCase();
      const simpleIngName = ingNameLower.split('(')[0].trim();

      // Check direct or fuzzy match in pantry
      let foundItem = pantryMap.get(ingNameLower) || pantryMap.get(simpleIngName);
      if (!foundItem) {
        // Try substring search
        for (const [key, val] of pantryMap.entries()) {
          if (ingNameLower.includes(key) || key.includes(simpleIngName)) {
            foundItem = val;
            break;
          }
        }
      }

      if (foundItem) {
        matchedCount++;
        usedPantryIngredients.push(ing.name);
        const daysLeft = Math.ceil((new Date(foundItem.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 3 && daysLeft >= 0) {
          expiringIngredientsUsed.push(`${foundItem.ingredientName} (${daysLeft}d left)`);
        }
      } else {
        missingIngredients.push(ing.name);
      }
    });

    const pantryRatio = requiredCount > 0 ? matchedCount / requiredCount : 0;
    const factor1_PantryMatch = pantryRatio * 35;

    // 2. Expiry Urgency Factor (Weight: 15%)
    // Heavy reward for utilizing food items nearing expiry to reduce food waste
    let factor2_Expiry = 0;
    if (expiringIngredientsUsed.length >= 2) {
      factor2_Expiry = 15;
    } else if (expiringIngredientsUsed.length === 1) {
      factor2_Expiry = 10;
    } else {
      factor2_Expiry = 2;
    }

    // 3. Dietary Compatibility (Weight: 12%)
    let factor3_Diet = 12;
    const effectiveDiet = requirements.dietaryRestrictions || userPreferences.diet || [];
    for (const diet of effectiveDiet) {
      if (diet === 'Vegetarian' && !recipe.tags.includes('Vegetarian') && recipe.tags.includes('Meat')) {
        factor3_Diet = 0;
      }
      if (diet === 'Vegan' && !recipe.tags.includes('Vegan') && (recipe.tags.includes('Dairy') || recipe.tags.includes('Meat'))) {
        factor3_Diet = 0;
      }
      if (diet === 'Gluten-Free' && !recipe.tags.includes('Gluten-Free') && recipe.ingredients.some(i => i.name.toLowerCase().includes('wheat'))) {
        factor3_Diet = 2;
      }
    }

    // 4. Allergy Safety (Weight: 10% - Hard exclusion)
    let factor4_Allergy = 10;
    const effectiveAllergies = requirements.allergies || userPreferences.allergies || [];
    for (const allergy of effectiveAllergies) {
      const allergyLower = allergy.toLowerCase();
      const hasAllergen = recipe.ingredients.some(i => i.name.toLowerCase().includes(allergyLower));
      if (hasAllergen) {
        factor4_Allergy = -100; // Hard eliminate
      }
    }

    // 5. Cooking Time Fit (Weight: 8%)
    const totalTime = recipe.prepTime + recipe.cookTime;
    const timeLimit = requirements.timeLimit || userPreferences.preferredCookingTime || 30;
    let factor5_Time = 8;
    if (totalTime <= timeLimit) {
      factor5_Time = 8;
    } else if (totalTime <= timeLimit + 10) {
      factor5_Time = 5;
    } else {
      factor5_Time = 2;
    }

    // 6. Budget Fit (Weight: 6%)
    let factor6_Budget = 6;
    const budgetPreference = requirements.budget || userPreferences.budget || 'Medium';
    if (budgetPreference === 'Low' && recipe.estimatedCost <= 100) {
      factor6_Budget = 6;
    } else if (budgetPreference === 'Low' && recipe.estimatedCost > 150) {
      factor6_Budget = 2;
    } else {
      factor6_Budget = 6;
    }

    // 7. Cooking Skill Fit (Weight: 5%)
    let factor7_Skill = 5;
    const userSkill = requirements.skillLevel || userPreferences.skillLevel || 'Beginner';
    if (userSkill === 'Beginner' && recipe.difficulty === 'Advanced') {
      factor7_Skill = 1;
    } else if (userSkill === 'Beginner' && recipe.difficulty === 'Intermediate') {
      factor7_Skill = 3;
    } else {
      factor7_Skill = 5;
    }

    // 8. Cuisine Preference (Weight: 4%)
    let factor8_Cuisine = 2;
    const targetCuisine = requirements.cuisine;
    const userCuisines = userPreferences.cuisines || [];
    if (targetCuisine && recipe.cuisine.toLowerCase() === targetCuisine.toLowerCase()) {
      factor8_Cuisine = 4;
    } else if (userCuisines.some(c => c.toLowerCase() === recipe.cuisine.toLowerCase())) {
      factor8_Cuisine = 4;
    }

    // 9. Nutritional Preference (Weight: 3%)
    let factor9_Nutrition = 3;
    const macroFocus = userPreferences.macroFocus || 'Balanced';
    if (macroFocus === 'High Protein' && recipe.nutrition.protein >= 18) {
      factor9_Nutrition = 3;
    } else if (macroFocus === 'Low Carb' && recipe.nutrition.carbs <= 20) {
      factor9_Nutrition = 3;
    }

    // 10. User History & Favorites (Weight: 2%)
    const factor10_History = isFavorite ? 2 : 1;

    // Total Score Calculation (0 to 100)
    let rawScore = factor1_PantryMatch + factor2_Expiry + factor3_Diet + factor4_Allergy +
                   factor5_Time + factor6_Budget + factor7_Skill + factor8_Cuisine +
                   factor9_Nutrition + factor10_History;

    // Normalize between 0 and 100
    const normalizedScore = Math.max(0, Math.min(100, Math.round(rawScore)));

    // Categorize into 3 Tiers
    let tier: RecommendationTier = 'HIGH_MATCH';
    if (normalizedScore >= 80) {
      tier = 'HIGH_MATCH';
    } else if (normalizedScore >= 50) {
      tier = 'PARTIAL_MATCH';
    } else {
      tier = 'CREATIVE_FALLBACK';
    }

    // Generate Explainability Points ("Why This Recipe?")
    const matchReasons: string[] = [];
    if (matchedCount > 0) {
      matchReasons.push(`Uses ${matchedCount} of ${requiredCount} required ingredients already in your pantry`);
    }
    if (expiringIngredientsUsed.length > 0) {
      matchReasons.push(`Uses ${expiringIngredientsUsed.join(', ')} before expiry to prevent waste`);
    }
    if (totalTime <= timeLimit) {
      matchReasons.push(`Quick & convenient — ready in just ${totalTime} minutes`);
    }
    if (recipe.estimatedCost <= 150) {
      matchReasons.push(`Budget-friendly at ~₹${recipe.estimatedCost} for ${recipe.servings} servings`);
    }
    if (recipe.tags.includes('High Protein')) {
      matchReasons.push(`Packed with ${recipe.nutrition.protein}g protein per serving`);
    }
    if (recipe.tags.includes('Vegetarian')) {
      matchReasons.push(`100% fits your Vegetarian preference`);
    }
    if (isFavorite) {
      matchReasons.push(`Matches your favorited recipes and cooking style`);
    }

    return {
      recipe,
      score: normalizedScore,
      tier,
      matchReasons,
      pantryIngredientsUsed: usedPantryIngredients,
      missingIngredients,
      expiringIngredientsUsed,
      estimatedCost: recipe.estimatedCost
    };
  }

  /**
   * Run recommendation engine across all recipes for a given user
   */
  public static getRecommendations(userId: string, requirements: CookingRequirements = {}): {
    highMatches: RecommendationResult[];
    partialMatches: RecommendationResult[];
    creativeFallbacks: RecommendationResult[];
    allRecommendations: RecommendationResult[];
  } {
    const allRecipes = dataStore.getAllRecipes();
    const pantryItems = dataStore.getPantry(userId);
    const preferences = dataStore.getPreferences(userId);

    // Filter by user selected ingredients if explicitly provided
    let effectivePantry = pantryItems;
    if (requirements.selectedPantryItemIds && requirements.selectedPantryItemIds.length > 0) {
      effectivePantry = pantryItems.filter(p => requirements.selectedPantryItemIds!.includes(p.id));
    }

    const results: RecommendationResult[] = [];

    for (const recipe of allRecipes) {
      const isFav = dataStore.isFavorite(userId, recipe.id);
      const scoreResult = this.scoreRecipe(recipe, effectivePantry, requirements, preferences, isFav);
      
      // If hard allergy exclusion triggered, skip recipe completely
      if (scoreResult.score > 0) {
        results.push(scoreResult);
      }
    }

    // Sort by highest score first
    results.sort((a, b) => b.score - a.score);

    const highMatches = results.filter(r => r.tier === 'HIGH_MATCH');
    const partialMatches = results.filter(r => r.tier === 'PARTIAL_MATCH');
    const creativeFallbacks = results.filter(r => r.tier === 'CREATIVE_FALLBACK');

    return {
      highMatches,
      partialMatches,
      creativeFallbacks,
      allRecommendations: results
    };
  }
}
