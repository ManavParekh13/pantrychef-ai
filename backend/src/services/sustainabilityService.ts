import { dataStore } from './dataStore';
import { KitchenImpactMetrics } from '../types';

export class SustainabilityService {
  public static getImpactMetrics(userId: string): KitchenImpactMetrics {
    return dataStore.getSustainabilityMetrics(userId);
  }

  public static logCookedMeal(userId: string, recipeId: string, ingredientsUsed: string[]) {
    return dataStore.logCookedRecipe(userId, recipeId, ingredientsUsed);
  }
}
