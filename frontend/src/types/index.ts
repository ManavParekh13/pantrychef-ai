export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface UserPreferences {
  diet: string[];
  allergies: string[];
  cuisines: string[];
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  budget: 'Low' | 'Medium' | 'Flexible';
  defaultServings: number;
  preferredCookingTime: number;
  spicePreference: 'Mild' | 'Medium' | 'Spicy';
  macroFocus?: string;
}

export interface PantryItem {
  id: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate: string;
  brand?: string;
  notes?: string;
  status: 'Fresh' | 'Expiring Soon' | 'Expired';
  createdAt?: string;
  updatedAt?: string;
}

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  optional?: boolean;
  isPantryMatch?: boolean;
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
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium?: number;
}

export interface Recipe {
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
  isFavorite?: boolean;
}

export type RecommendationTier = 'HIGH_MATCH' | 'PARTIAL_MATCH' | 'CREATIVE_FALLBACK';

export interface RecommendationResult {
  recipe: Recipe;
  score: number;
  tier: RecommendationTier;
  matchReasons: string[];
  pantryIngredientsUsed: string[];
  missingIngredients: string[];
  expiringIngredientsUsed: string[];
  estimatedCost: number;
}

export interface RecipeDetailResponse {
  recipe: Recipe;
  pantryBreakdown: {
    fromPantry: Ingredient[];
    needToBuy: Ingredient[];
    pantryMatchPercentage: number;
    tier: RecommendationTier;
    matchReasons: string[];
    expiringIngredientsUsed: string[];
  };
  nutritionDisclaimer: string;
  isFavorite: boolean;
  tutorialVideos: YouTubeVideo[];
}

export interface YouTubeVideo {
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
  totalWasteAvoidedCost: number;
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

export interface GroceryItem {
  id: string;
  userId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  completed: boolean;
  estimatedPrice?: number;
  recipeSource?: string;
  createdAt?: string;
}

export interface MealPlanItem {
  id: string;
  userId: string;
  date: string;
  mealType: string;
  recipeId: string;
  recipe?: Recipe;
  notes?: string;
}
