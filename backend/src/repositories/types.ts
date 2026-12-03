import { DietaryPreferences, PantryItemRecord, RecipeModel } from '../types';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewPantryItem {
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate: Date;
  brand?: string;
  notes?: string;
}

export type PantryItemUpdate = Partial<NewPantryItem>;

export interface GroceryItemRecord {
  id: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  completed: boolean;
  estimatedPrice: number | null;
  recipeSource: string | null;
  createdAt: Date;
}

export interface NewGroceryItem {
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  estimatedPrice?: number;
  recipeSource?: string;
}

export type GroceryItemUpdate = Partial<NewGroceryItem & { completed: boolean }>;

export interface MealPlanRecord {
  id: string;
  userId: string;
  date: Date;
  mealType: string;
  recipeId: string;
  notes: string | null;
  createdAt: Date;
  recipe?: RecipeModel;
}

export interface CookLogRecord {
  id: string;
  userId: string;
  recipeId: string;
  ingredientsUsed: string[];
  wasteAvoidedEstimate: number;
  itemsSavedCount: number;
  cookedAt: Date;
}

/**
 * Storage boundary for the API. Controllers only talk to this interface,
 * so the in-memory demo store and Postgres (Prisma) are interchangeable.
 */
export interface DataRepository {
  readonly kind: 'memory' | 'postgres';

  /** Cheap round trip used by /api/health. */
  ping(): Promise<boolean>;

  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserById(id: string): Promise<UserRecord | null>;
  createUser(name: string, email: string, passwordHash: string): Promise<UserRecord>;

  getPreferences(userId: string): Promise<DietaryPreferences>;
  updatePreferences(userId: string, prefs: Partial<DietaryPreferences>): Promise<DietaryPreferences>;

  getPantry(userId: string): Promise<PantryItemRecord[]>;
  addPantryItem(userId: string, item: NewPantryItem): Promise<PantryItemRecord>;
  updatePantryItem(userId: string, id: string, updates: PantryItemUpdate): Promise<PantryItemRecord | null>;
  deletePantryItem(userId: string, id: string): Promise<boolean>;

  /** Curated recipes plus recipes generated for this user. */
  getRecipes(userId?: string): Promise<RecipeModel[]>;
  getRecipeById(id: string): Promise<RecipeModel | null>;
  addRecipe(recipe: RecipeModel, ownerId?: string): Promise<RecipeModel>;

  getFavoriteIds(userId: string): Promise<Set<string>>;
  getFavorites(userId: string): Promise<RecipeModel[]>;
  toggleFavorite(userId: string, recipeId: string): Promise<{ isFavorite: boolean }>;

  getMealPlans(userId: string): Promise<MealPlanRecord[]>;
  addMealPlan(userId: string, item: { date: Date; mealType: string; recipeId: string; notes?: string }): Promise<MealPlanRecord>;
  deleteMealPlan(userId: string, id: string): Promise<boolean>;

  getGrocery(userId: string): Promise<GroceryItemRecord[]>;
  addGroceryItem(userId: string, item: NewGroceryItem): Promise<GroceryItemRecord>;
  updateGroceryItem(userId: string, id: string, updates: GroceryItemUpdate): Promise<GroceryItemRecord | null>;
  deleteGroceryItem(userId: string, id: string): Promise<boolean>;

  logCookedRecipe(userId: string, recipeId: string, ingredientsUsed: string[]): Promise<CookLogRecord>;
  getCookLogs(userId: string): Promise<CookLogRecord[]>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysUntil = (date: Date | string, now = Date.now()) =>
  Math.ceil((new Date(date).getTime() - now) / DAY_MS);

/** Status is derived from the expiry date on every read, so it never goes stale. */
export const pantryStatus = (expiryDate: Date | string): 'Fresh' | 'Expiring Soon' | 'Expired' => {
  const d = daysUntil(expiryDate);
  if (d <= 0) return 'Expired';
  if (d <= 3) return 'Expiring Soon';
  return 'Fresh';
};

/** Keep only the fields a client may change (no id/userId/createdAt mass-assignment). */
export const pickPantryUpdate = (body: any): PantryItemUpdate => {
  const out: PantryItemUpdate = {};
  if (typeof body?.ingredientName === 'string' && body.ingredientName.trim()) out.ingredientName = body.ingredientName.trim();
  if (body?.quantity !== undefined && Number.isFinite(Number(body.quantity))) out.quantity = Number(body.quantity);
  if (typeof body?.unit === 'string') out.unit = body.unit;
  if (typeof body?.category === 'string') out.category = body.category;
  if (body?.expiryDate && !isNaN(new Date(body.expiryDate).getTime())) out.expiryDate = new Date(body.expiryDate);
  if (typeof body?.brand === 'string') out.brand = body.brand;
  if (typeof body?.notes === 'string') out.notes = body.notes;
  return out;
};

export const pickGroceryUpdate = (body: any): GroceryItemUpdate => {
  const out: GroceryItemUpdate = {};
  if (typeof body?.ingredientName === 'string' && body.ingredientName.trim()) out.ingredientName = body.ingredientName.trim();
  if (body?.quantity !== undefined && Number.isFinite(Number(body.quantity))) out.quantity = Number(body.quantity);
  if (typeof body?.unit === 'string') out.unit = body.unit;
  if (typeof body?.category === 'string') out.category = body.category;
  if (body?.estimatedPrice !== undefined && Number.isFinite(Number(body.estimatedPrice))) out.estimatedPrice = Number(body.estimatedPrice);
  if (typeof body?.recipeSource === 'string') out.recipeSource = body.recipeSource;
  if (typeof body?.completed === 'boolean') out.completed = body.completed;
  return out;
};

const PREF_KEYS: (keyof DietaryPreferences)[] = [
  'diet', 'allergies', 'cuisines', 'skillLevel', 'budget', 'defaultServings',
  'preferredCookingTime', 'spicePreference', 'macroFocus'
];

export const pickPreferences = (body: any): Partial<DietaryPreferences> => {
  const out: any = {};
  for (const k of PREF_KEYS) if (body?.[k] !== undefined) out[k] = body[k];
  for (const k of ['diet', 'allergies', 'cuisines'] as const) {
    if (out[k] !== undefined && !(Array.isArray(out[k]) && out[k].every((v: unknown) => typeof v === 'string'))) delete out[k];
  }
  for (const k of ['defaultServings', 'preferredCookingTime'] as const) {
    if (out[k] !== undefined) {
      const n = Number(out[k]);
      if (Number.isFinite(n) && n > 0) out[k] = n; else delete out[k];
    }
  }
  return out;
};
