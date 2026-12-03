import { mentionsAllergen } from '../services/ingredientMatcher';
import { RecipeModel } from '../types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedRecipe?: RecipeModel;
}

export class RecipeSafetyValidator {
  public static validate(
    recipeData: any,
    userAllergies: string[] = [],
    dietaryRestrictions: string[] = []
  ): ValidationResult {
    const errors: string[] = [];

    if (!recipeData || typeof recipeData !== 'object') {
      return { isValid: false, errors: ['AI recipe response is not a valid JSON object.'] };
    }

    // 1. Required Fields Check
    if (!recipeData.title || typeof recipeData.title !== 'string' || recipeData.title.trim().length === 0) {
      errors.push('Recipe title is missing or empty.');
    }
    if (!recipeData.description || typeof recipeData.description !== 'string') {
      errors.push('Recipe description is missing.');
    }
    if (!Array.isArray(recipeData.ingredients) || recipeData.ingredients.length === 0) {
      errors.push('Recipe must contain at least one ingredient.');
    }
    if (!Array.isArray(recipeData.instructions) || recipeData.instructions.length === 0) {
      errors.push('Recipe must contain step-by-step instructions.');
    }

    // 2. Allergen Safety Check
    const ingredientsText = (recipeData.ingredients || [])
      .map((i: any) => (typeof i === 'string' ? i : i.name || ''))
      .join(' ')
      .toLowerCase();
    
    const instructionsText = (recipeData.instructions || [])
      .map((ins: any) => (typeof ins === 'string' ? ins : ins.instruction || ''))
      .join(' ')
      .toLowerCase();

    for (const allergy of userAllergies) {
      if (!allergy.trim()) continue;
      if (mentionsAllergen(ingredientsText, allergy) || mentionsAllergen(instructionsText, allergy)) {
        errors.push(`Safety Alert: Recipe contains or references prohibited allergen: "${allergy}".`);
      }
    }

    // 3. Dietary Restriction Check
    for (const diet of dietaryRestrictions) {
      if (diet === 'Vegetarian') {
        const nonVegKeywords = ['chicken', 'beef', 'pork', 'mutton', 'fish', 'prawn', 'shrimp', 'crab', 'bacon', 'meat'];
        for (const kw of nonVegKeywords) {
          if (ingredientsText.includes(kw)) {
            errors.push(`Dietary Violation: Recipe contains non-vegetarian ingredient "${kw}".`);
          }
        }
      }
      if (diet === 'Vegan') {
        const nonVeganKeywords = ['milk', 'cheese', 'paneer', 'curd', 'yogurt', 'butter', 'ghee', 'egg', 'honey', 'cream'];
        for (const kw of nonVeganKeywords) {
          if (ingredientsText.includes(kw)) {
            errors.push(`Dietary Violation: Recipe contains non-vegan ingredient "${kw}".`);
          }
        }
      }
    }

    // 4. Sanitize and Structure Recipe
    const prepTime = Number(recipeData.prepTime) || 10;
    const cookTime = Number(recipeData.cookTime) || 15;
    const servings = Number(recipeData.servings) || 2;
    const estimatedCost = Number(recipeData.estimatedCost) || 120;
    const calories = Number(recipeData.nutrition?.calories || recipeData.calories) || 320;

    const sanitizedIngredients = (recipeData.ingredients || []).map((i: any, idx: number) => {
      if (typeof i === 'string') {
        return { name: i, quantity: 1, unit: 'portion', category: 'Pantry' };
      }
      return {
        name: i.name || `Ingredient ${idx + 1}`,
        quantity: Number(i.quantity) || 1,
        unit: i.unit || 'unit',
        category: i.category || 'Pantry Staples',
        optional: Boolean(i.optional)
      };
    });

    const sanitizedInstructions = (recipeData.instructions || []).map((ins: any, idx: number) => {
      if (typeof ins === 'string') {
        return { step: idx + 1, instruction: ins, timerSeconds: 120 };
      }
      return {
        step: Number(ins.step) || idx + 1,
        instruction: ins.instruction || String(ins),
        timerSeconds: Number(ins.timerSeconds) || 180,
        tip: ins.tip || ''
      };
    });

    const nutrition = {
      calories: calories,
      protein: Number(recipeData.nutrition?.protein) || 12,
      carbs: Number(recipeData.nutrition?.carbs) || 35,
      fat: Number(recipeData.nutrition?.fat) || 10,
      fiber: Number(recipeData.nutrition?.fiber) || 4,
      sugar: Number(recipeData.nutrition?.sugar) || 2,
      sodium: Number(recipeData.nutrition?.sodium) || 350
    };

    const substitutions = Array.isArray(recipeData.substitutions)
      ? recipeData.substitutions
      : [
          {
            original: sanitizedIngredients[0]?.name || 'Main Ingredient',
            replacement: 'Tofu or Seasonal Vegetables',
            ratio: '1:1 ratio',
            tasteImpact: 'Mild and versatile.',
            textureImpact: 'Retains great consistency.',
            dietaryFit: ['Vegetarian', 'Vegan']
          }
        ];

    const sanitizedRecipe: RecipeModel = {
      id: recipeData.id || `ai_rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: recipeData.title.trim(),
      description: recipeData.description.trim(),
      cuisine: recipeData.cuisine || 'Fusion',
      difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(recipeData.difficulty) ? recipeData.difficulty : 'Beginner') as any,
      prepTime,
      cookTime,
      servings,
      estimatedCost,
      calories,
      imageUrl: recipeData.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      nutrition,
      ingredients: sanitizedIngredients,
      instructions: sanitizedInstructions,
      substitutions,
      tags: Array.isArray(recipeData.tags) ? recipeData.tags : ['AI Generated', 'Custom Kitchen Recipe']
    };

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedRecipe: errors.length === 0 ? sanitizedRecipe : undefined
    };
  }
}
