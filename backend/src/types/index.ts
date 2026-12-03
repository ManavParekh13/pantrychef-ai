export interface UserTokenPayload {
  userId: string;
  email: string;
}

export interface DietaryPreferences {
  diet: string[]; // e.g. ["Vegetarian", "Gluten-Free"]
  allergies: string[]; // e.g. ["Peanuts", "Lactose"]
  cuisines: string[]; // e.g. ["Indian", "Italian"]
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  budget: 'Low' | 'Medium' | 'Flexible';
  defaultServings: number;
  preferredCookingTime: number; // in minutes
  spicePreference: 'Mild' | 'Medium' | 'Spicy';
  macroFocus?: 'Balanced' | 'High Protein' | 'Low Carb' | 'Low Calorie';
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  optional?: boolean;
}

export interface RecipeInstruction {
  step: number;
  instruction: string;
  timerSeconds?: number;
  tip?: string;
}

export interface Substitution {
  original: string;
  replacement: string;
  ratio: string;
  tasteImpact: string;
  textureImpact: string;
  dietaryFit: string[];
}

export interface MacroNutrition {
  calories: number;
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number; // g
  sugar: number; // g
  sodium?: number; // mg
}

export interface RecipeModel {
  id: string;
  title: string;
  description: string;
  cuisine: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prepTime: number;
  cookTime: number;
  servings: number;
  estimatedCost: number;
  calories: number;
  imageUrl: string;
  nutrition: MacroNutrition;
  ingredients: Ingredient[];
  instructions: RecipeInstruction[];
  substitutions: Substitution[];
  tags: string[];
  /** null/undefined for the curated catalogue; the user id for AI-generated recipes */
  ownerId?: string | null;
  createdAt?: Date;
}

export type RecommendationTier = 'HIGH_MATCH' | 'PARTIAL_MATCH' | 'CREATIVE_FALLBACK';

export interface RecommendationResult {
  recipe: RecipeModel;
  score: number; // 0 - 100
  tier: RecommendationTier;
  matchReasons: string[];
  pantryIngredientsUsed: string[];
  missingIngredients: string[];
  expiringIngredientsUsed: string[];
  estimatedCost: number;
}

export interface CookingRequirements {
  selectedPantryItemIds?: string[];
  availableIngredients?: string[];
  servings?: number;
  timeLimit?: number; // minutes
  budget?: 'Low' | 'Medium' | 'Flexible';
  cuisine?: string;
  dietaryRestrictions?: string[];
  allergies?: string[];
  skillLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
  mealType?: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert';
}

export interface YouTubeVideoResult {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  duration: string;
  videoUrl: string;
  views?: string;
}

export interface KitchenImpactMetrics {
  totalIngredientsSaved: number;
  totalWasteAvoidedCost: number; // in ₹
  recipesCookedCount: number;
  co2SavedKg: number;
  expiringItemsCount: number;
  expiringSoonItems: {
    id: string;
    name: string;
    daysLeft: number;
    category: string;
    quantity: number;
    unit: string;
  }[];
}

export interface PantryItemRecord {
  id: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate: Date;
  brand?: string | null;
  notes?: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}
