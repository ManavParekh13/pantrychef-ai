import { CookingRequirements } from '../../types';

/**
 * Deterministic template recipe built from the available ingredients.
 * Used when Gemini is not configured or its answer is unusable; results are
 * tagged 'Rule-based fallback' so the UI can label them.
 */

export class RuleBasedRecipeProvider {
  public async generateRecipe(requirements: CookingRequirements): Promise<any> {
    const ingredients = requirements.availableIngredients && requirements.availableIngredients.length > 0
      ? requirements.availableIngredients
      : ['Tomatoes', 'Onion', 'Capsicum', 'Potato', 'Spices'];

    const cuisine = requirements.cuisine || 'Modern Fusion';
    const servings = requirements.servings || 2;
    const timeLimit = requirements.timeLimit || 25;
    const mealType = requirements.mealType || 'Dinner';
    const primaryIngredient = ingredients[0] || 'Seasonal Vegetables';
    const secondaryIngredient = ingredients[1] || 'Aromatic Herbs';

    const titleTemplates = [
      `Chef's Special ${primaryIngredient} & ${secondaryIngredient} ${cuisine} Skillet`,
      `Quick Gourmet ${primaryIngredient} ${mealType} Bowl`,
      `Artisanal Spiced ${primaryIngredient} Sauté with ${secondaryIngredient}`,
      `Crisp Golden ${primaryIngredient} Stir-Fry`
    ];

    const chosenTitle = titleTemplates[ingredients.join('').length % titleTemplates.length];

    return {
      title: chosenTitle,
      description: `A delicious ${cuisine.toLowerCase()} inspired ${mealType.toLowerCase()} dish carefully designed to make maximum use of your ${ingredients.slice(0, 3).join(', ')} while keeping preparation effortless.`,
      cuisine,
      difficulty: requirements.skillLevel || 'Beginner',
      prepTime: Math.min(10, Math.floor(timeLimit * 0.3)),
      cookTime: Math.min(15, Math.floor(timeLimit * 0.7)),
      servings,
      estimatedCost: 110,
      calories: 310,
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
      nutrition: {
        calories: 310,
        protein: 16,
        carbs: 24,
        fat: 14,
        fiber: 5,
        sugar: 3,
        sodium: 410
      },
      ingredients: ingredients.map((ing, idx) => ({
        name: ing,
        quantity: idx === 0 ? 200 : idx === 1 ? 1 : 2,
        unit: idx === 0 ? 'g' : idx === 1 ? 'pcs' : 'tbsp',
        category: 'Pantry'
      })),
      instructions: [
        {
          step: 1,
          instruction: `Prep and gently wash ${ingredients.slice(0, 3).join(' and ')}. Cut into uniform bite-sized portions.`,
          timerSeconds: 120,
          tip: 'Uniform cuts ensure even browning and texture.'
        },
        {
          step: 2,
          instruction: `Warm 1 tablespoon of cooking oil in a wide skillet over medium heat. Sauté ${ingredients[1] || 'onions'} until lightly golden and aromatic.`,
          timerSeconds: 180,
          tip: 'A pinch of salt draws out moisture and speeds caramelization.'
        },
        {
          step: 3,
          instruction: `Toss in ${ingredients[0] || 'main ingredient'} and your preferred seasonings. Sauté gently on medium-high heat.`,
          timerSeconds: 300,
          tip: 'Keep the pan moving to prevent sticking.'
        },
        {
          step: 4,
          instruction: `Lower heat, cover with lid, and allow flavors to meld together for 4 minutes.`,
          timerSeconds: 240,
          tip: 'Steam locks in juiciness and nutrients.'
        },
        {
          step: 5,
          instruction: `Uncover, finish with a burst of high heat and fresh herbs. Plate immediately and enjoy hot.`,
          timerSeconds: 60,
          tip: 'Serve fresh for maximum crispness.'
        }
      ],
      substitutions: [
        {
          original: primaryIngredient,
          replacement: 'Tofu, Mushrooms, or Boiled Chickpeas',
          ratio: '1:1 ratio',
          tasteImpact: 'Mild and savory, takes on pan flavors smoothly.',
          textureImpact: 'Retains satisfying chew.',
          dietaryFit: ['Vegetarian', 'Vegan', 'High Protein']
        },
        {
          original: 'Cooking Oil',
          replacement: 'Butter or Ghee',
          ratio: '1 tbsp',
          tasteImpact: 'Richer, nutty aroma.',
          textureImpact: 'Smooth mouthfeel.',
          dietaryFit: ['Vegetarian']
        }
      ],
      tags: ['Rule-based fallback', 'Uses Your Pantry', 'Quick Prep']
    };
  }
}
