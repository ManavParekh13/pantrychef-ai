import { repo, daysUntil } from '../repositories';
import { KitchenImpactMetrics } from '../types';

/** CO2e per rescued item, a rough average for household produce and dairy. */
const CO2_KG_PER_ITEM = 0.45;

export class SustainabilityService {
  /** All numbers come from the user's own cook logs and pantry; nothing is padded. */
  public static async getImpactMetrics(userId: string): Promise<KitchenImpactMetrics> {
    const [logs, pantry] = await Promise.all([repo.getCookLogs(userId), repo.getPantry(userId)]);

    const expiringSoonItems = pantry
      .map(p => ({ p, daysLeft: daysUntil(p.expiryDate) }))
      .filter(({ daysLeft }) => daysLeft >= 0 && daysLeft <= 3)
      .map(({ p, daysLeft }) => ({
        id: p.id,
        name: p.ingredientName,
        daysLeft: Math.max(1, daysLeft),
        category: p.category,
        quantity: p.quantity,
        unit: p.unit
      }));

    const totalIngredientsSaved = logs.reduce((acc, l) => acc + l.itemsSavedCount, 0);
    const totalWasteAvoidedCost = logs.reduce((acc, l) => acc + l.wasteAvoidedEstimate, 0);

    return {
      totalIngredientsSaved,
      totalWasteAvoidedCost,
      recipesCookedCount: logs.length,
      co2SavedKg: parseFloat((totalIngredientsSaved * CO2_KG_PER_ITEM).toFixed(1)),
      expiringItemsCount: expiringSoonItems.length,
      expiringSoonItems
    };
  }

  public static logCookedMeal(userId: string, recipeId: string, ingredientsUsed: string[]) {
    return repo.logCookedRecipe(userId, recipeId, ingredientsUsed);
  }
}
