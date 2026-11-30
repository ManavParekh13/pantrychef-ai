import { CookingRequirements, RecipeModel } from '../types';
import { MockAIProvider } from './providers/mockProvider';
import { GeminiAIProvider } from './providers/geminiProvider';
import { OpenAIProvider } from './providers/openaiProvider';
import { RecipeSafetyValidator } from './validator';

export class AIService {
  private mockProvider = new MockAIProvider();
  private geminiProvider?: GeminiAIProvider;
  private openaiProvider?: OpenAIProvider;

  constructor() {
    if (process.env.GEMINI_API_KEY) {
      this.geminiProvider = new GeminiAIProvider(process.env.GEMINI_API_KEY);
    }
    if (process.env.OPENAI_API_KEY) {
      this.openaiProvider = new OpenAIProvider(process.env.OPENAI_API_KEY);
    }
  }

  public async generateRecipe(
    requirements: CookingRequirements,
    userAllergies: string[] = [],
    dietaryRestrictions: string[] = []
  ): Promise<{ recipe: RecipeModel; warnings?: string[] }> {
    let rawResult: any = null;

    // Try primary active provider
    try {
      if (this.geminiProvider) {
        rawResult = await this.geminiProvider.generateRecipe(requirements);
      } else if (this.openaiProvider) {
        rawResult = await this.openaiProvider.generateRecipe(requirements);
      } else {
        rawResult = await this.mockProvider.generateRecipe(requirements);
      }
    } catch (err) {
      console.warn('External AI provider failed, falling back to built-in Intelligent Recipe Synthesizer:', err);
      rawResult = await this.mockProvider.generateRecipe(requirements);
    }

    // Safety and Schema Validation
    let validation = RecipeSafetyValidator.validate(rawResult, userAllergies, dietaryRestrictions);

    if (!validation.isValid) {
      console.warn('AI Recipe validation failed with warnings:', validation.errors, 'Regenerating safe recipe...');
      // Safe fallback regeneration
      rawResult = await this.mockProvider.generateRecipe(requirements);
      validation = RecipeSafetyValidator.validate(rawResult, userAllergies, dietaryRestrictions);
    }

    if (!validation.sanitizedRecipe) {
      throw new Error(`Failed to validate recipe safety: ${validation.errors.join(', ')}`);
    }

    return {
      recipe: validation.sanitizedRecipe,
      warnings: validation.errors.length > 0 ? validation.errors : undefined
    };
  }
}

export const aiService = new AIService();
