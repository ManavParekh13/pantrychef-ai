import { CookingRequirements, RecipeModel } from '../types';
import { RuleBasedRecipeProvider } from './providers/ruleBasedProvider';
import { RecipeSafetyValidator } from './validator';
import { geminiClient, describeAiError } from './geminiClient';
import { aiRecipeSchema, RECIPE_JSON_SHAPE } from './recipeSchema';
import { mentionsAllergen } from '../services/ingredientMatcher';

export type RecipeSource = 'ai' | 'fallback';

export interface GeneratedRecipe {
  recipe: RecipeModel;
  /** 'ai' when the model's answer passed validation; 'fallback' when the rule-based generator was used. */
  source: RecipeSource;
  /** Why the fallback was used (never contains secrets). */
  fallbackReason?: string;
  warnings?: string[];
}

export const FALLBACK_TAG = 'Rule-based fallback';
export const AI_TAG = 'AI Generated';

const buildPrompt = (req: CookingRequirements, allergies: string[], diet: string[]) => `You are a careful home-cooking assistant.
Create ONE recipe that uses as many of the available ingredients as possible.
- Available ingredients: ${req.availableIngredients?.join(', ') || 'common pantry staples'}
- Servings: ${req.servings || 2}
- Total time limit: ${req.timeLimit || 30} minutes
- Budget: ${req.budget || 'Medium'} (costs in Indian rupees)
- Cuisine: ${req.cuisine || 'any'}
- Diet: ${diet.join(', ') || 'none'}
- NEVER include these allergens or anything made from them: ${allergies.join(', ') || 'none'}
- Skill level: ${req.skillLevel || 'Beginner'}
- Meal type: ${req.mealType || 'Dinner'}
Nutrition values are per serving and approximate.
Reply with JSON only, exactly this shape:
${RECIPE_JSON_SHAPE}`;

export class AIService {
  private fallbackProvider = new RuleBasedRecipeProvider();

  public async generateRecipe(
    requirements: CookingRequirements,
    userAllergies: string[] = [],
    dietaryRestrictions: string[] = []
  ): Promise<GeneratedRecipe> {
    let fallbackReason = 'GEMINI_API_KEY is not configured';

    if (geminiClient.isConfigured()) {
      try {
        const raw = await geminiClient.generateJson([{ text: buildPrompt(requirements, userAllergies, dietaryRestrictions) }]);
        const parsed = aiRecipeSchema.safeParse(raw);
        if (!parsed.success) {
          fallbackReason = `model output failed schema validation (${parsed.error.issues[0]?.path.join('.') || 'root'})`;
        } else {
          const data = parsed.data;
          const validation = RecipeSafetyValidator.validate(
            { ...data, calories: data.nutrition.calories, tags: [AI_TAG, ...data.tags.filter(t => t !== FALLBACK_TAG)] },
            userAllergies,
            dietaryRestrictions
          );
          if (validation.isValid && validation.sanitizedRecipe) {
            return { recipe: validation.sanitizedRecipe, source: 'ai' };
          }
          fallbackReason = `model output failed safety checks: ${validation.errors.join('; ')}`;
        }
      } catch (err) {
        fallbackReason = `Gemini request failed (${describeAiError(err)})`;
      }
      console.warn(`[ai] using rule-based fallback: ${fallbackReason}`);
    }

    // Never feed an allergen into the template.
    const safeRequirements = {
      ...requirements,
      availableIngredients: requirements.availableIngredients?.filter(i => !userAllergies.some(a => mentionsAllergen(i, a)))
    };
    const raw = await this.fallbackProvider.generateRecipe(safeRequirements);
    const validation = RecipeSafetyValidator.validate(raw, userAllergies, dietaryRestrictions);
    if (!validation.sanitizedRecipe) {
      throw new Error(`Could not build a recipe that is safe for your restrictions: ${validation.errors.join('; ')}`);
    }
    return {
      recipe: validation.sanitizedRecipe,
      source: 'fallback',
      fallbackReason,
      warnings: validation.errors.length ? validation.errors : undefined
    };
  }
}

export const aiService = new AIService();
