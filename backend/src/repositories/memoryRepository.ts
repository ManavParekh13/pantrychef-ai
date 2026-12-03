import { randomUUID } from 'crypto';
import { DietaryPreferences, PantryItemRecord, RecipeModel } from '../types';
import {
  CookLogRecord, DataRepository, GroceryItemRecord, GroceryItemUpdate, MealPlanRecord,
  NewGroceryItem, NewPantryItem, PantryItemUpdate, UserRecord, pantryStatus
} from './types';
import {
  DEFAULT_PREFERENCES, DEFAULT_RECIPES, DEFAULT_USER, buildDemoCookLogs, buildDemoGrocery,
  buildDemoMealPlans, buildDemoPantry
} from './seedData';

const newId = (prefix: string) => `${prefix}_${randomUUID()}`;

/**
 * In-memory store (DATA_STORE=memory). Data resets on restart.
 * Used by the test suite and for zero-setup local development.
 */
export class MemoryRepository implements DataRepository {
  readonly kind = 'memory' as const;

  private users: UserRecord[];
  private preferences = new Map<string, DietaryPreferences>();
  private pantry: PantryItemRecord[];
  private recipes: RecipeModel[];
  private favorites = new Set<string>();
  private grocery: GroceryItemRecord[];
  private mealPlans: Omit<MealPlanRecord, 'recipe'>[];
  private cookLogs: CookLogRecord[];

  constructor(demoPasswordHash: string) {
    const at = new Date();
    this.users = [{ ...DEFAULT_USER, passwordHash: demoPasswordHash }];
    this.preferences.set(DEFAULT_USER.id, structuredClone(DEFAULT_PREFERENCES));
    this.pantry = buildDemoPantry(at);
    this.recipes = structuredClone(DEFAULT_RECIPES);
    this.favorites.add(`${DEFAULT_USER.id}:rec_paneer_tikka`);
    this.grocery = buildDemoGrocery(at);
    this.mealPlans = buildDemoMealPlans(at);
    this.cookLogs = buildDemoCookLogs(at);
  }

  async ping() { return true; }

  async getUserByEmail(email: string) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async getUserById(id: string) {
    return this.users.find(u => u.id === id) || null;
  }

  async createUser(name: string, email: string, passwordHash: string) {
    const user: UserRecord = {
      id: newId('usr'),
      name,
      email,
      passwordHash,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(user);
    this.preferences.set(user.id, structuredClone(DEFAULT_PREFERENCES));
    return user;
  }

  async getPreferences(userId: string) {
    return structuredClone(this.preferences.get(userId) || DEFAULT_PREFERENCES);
  }

  async updatePreferences(userId: string, prefs: Partial<DietaryPreferences>) {
    const updated = { ...(await this.getPreferences(userId)), ...prefs };
    this.preferences.set(userId, updated);
    return structuredClone(updated);
  }

  private withStatus = (p: PantryItemRecord): PantryItemRecord => ({ ...p, status: pantryStatus(p.expiryDate) });

  async getPantry(userId: string) {
    return this.pantry.filter(p => p.userId === userId).map(this.withStatus);
  }

  async addPantryItem(userId: string, item: NewPantryItem) {
    const now = new Date();
    const record: PantryItemRecord = {
      id: newId('pnt'),
      userId,
      ingredientName: item.ingredientName,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      expiryDate: new Date(item.expiryDate),
      brand: item.brand ?? '',
      notes: item.notes ?? '',
      status: pantryStatus(item.expiryDate),
      createdAt: now,
      updatedAt: now
    };
    this.pantry.push(record);
    return { ...record };
  }

  async updatePantryItem(userId: string, id: string, updates: PantryItemUpdate) {
    const idx = this.pantry.findIndex(p => p.id === id && p.userId === userId);
    if (idx === -1) return null;
    this.pantry[idx] = { ...this.pantry[idx], ...updates, updatedAt: new Date() };
    return this.withStatus(this.pantry[idx]);
  }

  async deletePantryItem(userId: string, id: string) {
    const idx = this.pantry.findIndex(p => p.id === id && p.userId === userId);
    if (idx === -1) return false;
    this.pantry.splice(idx, 1);
    return true;
  }

  async getRecipes(userId?: string) {
    return this.recipes.filter(r => !r.ownerId || r.ownerId === userId).map(r => ({ ...r }));
  }

  async getRecipeById(id: string) {
    const r = this.recipes.find(x => x.id === id);
    return r ? { ...r } : null;
  }

  async addRecipe(recipe: RecipeModel, ownerId?: string) {
    const stored = { ...recipe, ownerId: ownerId ?? null };
    this.recipes.push(stored);
    return { ...stored };
  }

  async getFavoriteIds(userId: string) {
    const prefix = `${userId}:`;
    return new Set(Array.from(this.favorites).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)));
  }

  async getFavorites(userId: string) {
    const ids = await this.getFavoriteIds(userId);
    return this.recipes.filter(r => ids.has(r.id)).map(r => ({ ...r }));
  }

  async toggleFavorite(userId: string, recipeId: string) {
    const key = `${userId}:${recipeId}`;
    if (this.favorites.has(key)) {
      this.favorites.delete(key);
      return { isFavorite: false };
    }
    this.favorites.add(key);
    return { isFavorite: true };
  }

  async getMealPlans(userId: string) {
    return Promise.all(
      this.mealPlans
        .filter(mp => mp.userId === userId)
        .map(async mp => ({ ...mp, recipe: (await this.getRecipeById(mp.recipeId)) ?? undefined }))
    );
  }

  async addMealPlan(userId: string, item: { date: Date; mealType: string; recipeId: string; notes?: string }) {
    const plan = {
      id: newId('mp'),
      userId,
      date: new Date(item.date),
      mealType: item.mealType,
      recipeId: item.recipeId,
      notes: item.notes || '',
      createdAt: new Date()
    };
    this.mealPlans.push(plan);
    return { ...plan, recipe: (await this.getRecipeById(item.recipeId)) ?? undefined };
  }

  async deleteMealPlan(userId: string, id: string) {
    const idx = this.mealPlans.findIndex(mp => mp.id === id && mp.userId === userId);
    if (idx === -1) return false;
    this.mealPlans.splice(idx, 1);
    return true;
  }

  async getGrocery(userId: string) {
    return this.grocery.filter(g => g.userId === userId).map(g => ({ ...g }));
  }

  async addGroceryItem(userId: string, item: NewGroceryItem) {
    const record: GroceryItemRecord = {
      id: newId('groc'),
      userId,
      ingredientName: item.ingredientName,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category || 'Other',
      completed: false,
      estimatedPrice: item.estimatedPrice ?? null,
      recipeSource: item.recipeSource ?? null,
      createdAt: new Date()
    };
    this.grocery.push(record);
    return { ...record };
  }

  async updateGroceryItem(userId: string, id: string, updates: GroceryItemUpdate) {
    const idx = this.grocery.findIndex(g => g.id === id && g.userId === userId);
    if (idx === -1) return null;
    this.grocery[idx] = { ...this.grocery[idx], ...updates };
    return { ...this.grocery[idx] };
  }

  async deleteGroceryItem(userId: string, id: string) {
    const idx = this.grocery.findIndex(g => g.id === id && g.userId === userId);
    if (idx === -1) return false;
    this.grocery.splice(idx, 1);
    return true;
  }

  async logCookedRecipe(userId: string, recipeId: string, ingredientsUsed: string[]) {
    const log: CookLogRecord = {
      id: newId('cl'),
      userId,
      recipeId,
      ingredientsUsed,
      wasteAvoidedEstimate: Math.max(30, ingredientsUsed.length * 25),
      itemsSavedCount: ingredientsUsed.length,
      cookedAt: new Date()
    };
    this.cookLogs.push(log);
    return { ...log };
  }

  async getCookLogs(userId: string) {
    return this.cookLogs.filter(c => c.userId === userId).map(c => ({ ...c }));
  }
}
