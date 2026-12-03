import { randomUUID } from 'crypto';
import { Prisma, PrismaClient } from '@prisma/client';
import { DietaryPreferences, PantryItemRecord, RecipeModel } from '../types';
import {
  CookLogRecord, DataRepository, GroceryItemRecord, GroceryItemUpdate, MealPlanRecord,
  NewGroceryItem, NewPantryItem, PantryItemUpdate, pantryStatus
} from './types';
import { DEFAULT_PREFERENCES } from './seedData';

const newId = (prefix: string) => `${prefix}_${randomUUID()}`;

type RecipeRow = Prisma.RecipeGetPayload<object>;
type PantryRow = Prisma.PantryItemGetPayload<object>;
type PrefRow = Prisma.UserPreferenceGetPayload<object>;

export const recipeFromRow = (r: RecipeRow): RecipeModel => ({
  id: r.id,
  title: r.title,
  description: r.description,
  cuisine: r.cuisine,
  difficulty: r.difficulty as RecipeModel['difficulty'],
  prepTime: r.prepTime,
  cookTime: r.cookTime,
  servings: r.servings,
  estimatedCost: r.estimatedCost,
  calories: r.calories,
  imageUrl: r.imageUrl,
  nutrition: r.nutrition as unknown as RecipeModel['nutrition'],
  ingredients: r.ingredients as unknown as RecipeModel['ingredients'],
  instructions: r.instructions as unknown as RecipeModel['instructions'],
  substitutions: r.substitutions as unknown as RecipeModel['substitutions'],
  tags: r.tags,
  ownerId: r.ownerId,
  createdAt: r.createdAt
});

export const recipeToRow = (r: RecipeModel, ownerId?: string | null): Prisma.RecipeUncheckedCreateInput => ({
  id: r.id,
  ownerId: ownerId ?? null,
  title: r.title,
  description: r.description,
  cuisine: r.cuisine,
  difficulty: r.difficulty,
  prepTime: Math.round(r.prepTime),
  cookTime: Math.round(r.cookTime),
  servings: Math.round(r.servings),
  estimatedCost: r.estimatedCost,
  calories: Math.round(r.calories),
  imageUrl: r.imageUrl,
  nutrition: r.nutrition as unknown as Prisma.InputJsonValue,
  ingredients: r.ingredients as unknown as Prisma.InputJsonValue,
  instructions: r.instructions as unknown as Prisma.InputJsonValue,
  substitutions: r.substitutions as unknown as Prisma.InputJsonValue,
  tags: r.tags
});

const pantryFromRow = (p: PantryRow): PantryItemRecord => ({
  ...p,
  brand: p.brand ?? '',
  notes: p.notes ?? '',
  status: pantryStatus(p.expiryDate)
});

const prefsFromRow = (p: PrefRow): DietaryPreferences => ({
  diet: p.diet,
  allergies: p.allergies,
  cuisines: p.cuisines,
  skillLevel: p.skillLevel as DietaryPreferences['skillLevel'],
  budget: p.budget as DietaryPreferences['budget'],
  defaultServings: p.defaultServings,
  preferredCookingTime: p.preferredCookingTime,
  spicePreference: p.spicePreference as DietaryPreferences['spicePreference'],
  macroFocus: (p.macroFocus ?? undefined) as DietaryPreferences['macroFocus']
});

/** Postgres-backed store (DATA_STORE=postgres). */
export class PrismaRepository implements DataRepository {
  readonly kind = 'postgres' as const;

  constructor(private db: PrismaClient) {}

  async ping() {
    await this.db.$queryRaw`SELECT 1`;
    return true;
  }

  getUserByEmail(email: string) {
    return this.db.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
  }

  getUserById(id: string) {
    return this.db.user.findUnique({ where: { id } });
  }

  createUser(name: string, email: string, passwordHash: string) {
    return this.db.user.create({
      data: {
        id: newId('usr'),
        name,
        email,
        passwordHash,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
        preferences: { create: { ...DEFAULT_PREFERENCES } }
      }
    });
  }

  async getPreferences(userId: string) {
    const row = await this.db.userPreference.findUnique({ where: { userId } });
    return row ? prefsFromRow(row) : structuredClone(DEFAULT_PREFERENCES);
  }

  async updatePreferences(userId: string, prefs: Partial<DietaryPreferences>) {
    const row = await this.db.userPreference.upsert({
      where: { userId },
      update: prefs,
      create: { ...DEFAULT_PREFERENCES, ...prefs, userId }
    });
    return prefsFromRow(row);
  }

  async getPantry(userId: string) {
    const rows = await this.db.pantryItem.findMany({ where: { userId }, orderBy: { expiryDate: 'asc' } });
    return rows.map(pantryFromRow);
  }

  async addPantryItem(userId: string, item: NewPantryItem) {
    const row = await this.db.pantryItem.create({
      data: { id: newId('pnt'), userId, ...item, brand: item.brand ?? '', notes: item.notes ?? '' }
    });
    return pantryFromRow(row);
  }

  async updatePantryItem(userId: string, id: string, updates: PantryItemUpdate) {
    const { count } = await this.db.pantryItem.updateMany({ where: { id, userId }, data: updates });
    if (count === 0) return null;
    const row = await this.db.pantryItem.findUnique({ where: { id } });
    return row ? pantryFromRow(row) : null;
  }

  async deletePantryItem(userId: string, id: string) {
    const { count } = await this.db.pantryItem.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  async getRecipes(userId?: string) {
    const rows = await this.db.recipe.findMany({
      where: { OR: [{ ownerId: null }, ...(userId ? [{ ownerId: userId }] : [])] },
      orderBy: { createdAt: 'asc' }
    });
    return rows.map(recipeFromRow);
  }

  async getRecipeById(id: string) {
    const row = await this.db.recipe.findUnique({ where: { id } });
    return row ? recipeFromRow(row) : null;
  }

  async addRecipe(recipe: RecipeModel, ownerId?: string) {
    const row = await this.db.recipe.create({ data: recipeToRow(recipe, ownerId) });
    return recipeFromRow(row);
  }

  async getFavoriteIds(userId: string) {
    const rows = await this.db.favorite.findMany({ where: { userId }, select: { recipeId: true } });
    return new Set(rows.map(r => r.recipeId));
  }

  async getFavorites(userId: string) {
    const rows = await this.db.favorite.findMany({ where: { userId }, include: { recipe: true }, orderBy: { createdAt: 'asc' } });
    return rows.map(r => recipeFromRow(r.recipe));
  }

  async toggleFavorite(userId: string, recipeId: string) {
    const { count } = await this.db.favorite.deleteMany({ where: { userId, recipeId } });
    if (count > 0) return { isFavorite: false };
    await this.db.favorite.create({ data: { userId, recipeId } });
    return { isFavorite: true };
  }

  async getMealPlans(userId: string): Promise<MealPlanRecord[]> {
    const rows = await this.db.mealPlan.findMany({ where: { userId }, include: { recipe: true }, orderBy: { date: 'asc' } });
    return rows.map(({ recipe, ...mp }) => ({ ...mp, recipe: recipeFromRow(recipe) }));
  }

  async addMealPlan(userId: string, item: { date: Date; mealType: string; recipeId: string; notes?: string }) {
    const { recipe, ...mp } = await this.db.mealPlan.create({
      data: { id: newId('mp'), userId, date: new Date(item.date), mealType: item.mealType, recipeId: item.recipeId, notes: item.notes || '' },
      include: { recipe: true }
    });
    return { ...mp, recipe: recipeFromRow(recipe) };
  }

  async deleteMealPlan(userId: string, id: string) {
    const { count } = await this.db.mealPlan.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  getGrocery(userId: string): Promise<GroceryItemRecord[]> {
    return this.db.groceryItem.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
  }

  addGroceryItem(userId: string, item: NewGroceryItem) {
    return this.db.groceryItem.create({
      data: {
        id: newId('groc'),
        userId,
        ingredientName: item.ingredientName,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category || 'Other',
        estimatedPrice: item.estimatedPrice ?? null,
        recipeSource: item.recipeSource ?? null
      }
    });
  }

  async updateGroceryItem(userId: string, id: string, updates: GroceryItemUpdate) {
    const { count } = await this.db.groceryItem.updateMany({ where: { id, userId }, data: updates });
    if (count === 0) return null;
    return this.db.groceryItem.findUnique({ where: { id } });
  }

  async deleteGroceryItem(userId: string, id: string) {
    const { count } = await this.db.groceryItem.deleteMany({ where: { id, userId } });
    return count > 0;
  }

  logCookedRecipe(userId: string, recipeId: string, ingredientsUsed: string[]): Promise<CookLogRecord> {
    return this.db.cookLog.create({
      data: {
        id: newId('cl'),
        userId,
        recipeId,
        ingredientsUsed,
        wasteAvoidedEstimate: Math.max(30, ingredientsUsed.length * 25),
        itemsSavedCount: ingredientsUsed.length
      }
    });
  }

  getCookLogs(userId: string): Promise<CookLogRecord[]> {
    return this.db.cookLog.findMany({ where: { userId }, orderBy: { cookedAt: 'desc' } });
  }
}
