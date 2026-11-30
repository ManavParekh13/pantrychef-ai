'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  Flame,
  IndianRupee,
  ChefHat,
  Heart,
  ShoppingCart,
  CheckCircle2,
  AlertCircle,
  Play,
  ArrowLeft,
  Share2,
  Sparkles,
  Check
} from 'lucide-react';
import { api } from '../../../lib/api';
import { RecipeDetailResponse, Ingredient } from '../../../types';
import { WhyThisRecipeCard } from '../../../components/recommendation/WhyThisRecipeCard';
import { MatchTierBadge } from '../../../components/recommendation/MatchTierBadge';
import { ServingScaler } from '../../../components/cooking/ServingScaler';
import { TimerWidget } from '../../../components/cooking/TimerWidget';
import { CookingModeModal } from '../../../components/cooking/CookingModeModal';
import { SubstitutionCard } from '../../../components/recipes/SubstitutionCard';
import { NutritionChart } from '../../../components/nutrition/NutritionChart';
import { YouTubePlayer } from '../../../components/video/YouTubePlayer';
import { Button } from '../../../components/ui/Button';

export default function RecipeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const recipeId = params.id as string;

  const [data, setData] = useState<RecipeDetailResponse | null>(null);
  const [servings, setServings] = useState<number>(2);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [isCookingModeOpen, setIsCookingModeOpen] = useState<boolean>(false);
  const [isAddingGrocery, setIsAddingGrocery] = useState<boolean>(false);
  const [grocerySuccessMessage, setGrocerySuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchRecipe = async (servingCount?: number) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/recipes/${recipeId}`, {
        params: servingCount ? { servings: servingCount } : undefined
      });
      setData(res.data);
      setServings(res.data.recipe.servings);
      setIsFavorite(res.data.isFavorite);
    } catch (err) {
      console.error('Failed to load recipe detail:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (recipeId) {
      fetchRecipe();
    }
  }, [recipeId]);

  const handleServingsChange = (newServings: number) => {
    setServings(newServings);
    fetchRecipe(newServings);
  };

  const handleToggleFavorite = async () => {
    try {
      const res = await api.post('/favorites/toggle', { recipeId });
      setIsFavorite(res.data.isFavorite);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const handleAddMissingToGrocery = async () => {
    if (!data?.pantryBreakdown.needToBuy || data.pantryBreakdown.needToBuy.length === 0) return;
    setIsAddingGrocery(true);
    try {
      const missingNames = data.pantryBreakdown.needToBuy.map((i) => i.name);
      await api.post('/grocery/import-from-recipe', {
        recipeId: data.recipe.id,
        missingIngredients: missingNames
      });
      setGrocerySuccessMessage(`Added ${missingNames.length} items to your Grocery List!`);
      setTimeout(() => setGrocerySuccessMessage(null), 4000);
    } catch (err) {
      console.error('Failed to add to grocery:', err);
    } finally {
      setIsAddingGrocery(false);
    }
  };

  const handleFinishCooking = async () => {
    if (!data) return;
    try {
      const usedIngredients = data.pantryBreakdown.fromPantry.map((i) => i.name);
      await api.post('/sustainability/log-cook', {
        recipeId: data.recipe.id,
        ingredientsUsed: usedIngredients
      });
    } catch (e) {
      console.error('Failed to log cook:', e);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-3">
        <Sparkles className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading recipe details & scoring pantry matches...</p>
      </div>
    );
  }

  const { recipe, pantryBreakdown, tutorialVideos } = data;
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Back Button & Top Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/recipes"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Recommendations</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFavorite}
            className={`p-2.5 rounded-2xl border transition-all ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-xs'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            aria-label="Toggle Favorite"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCookingModeOpen(true)}
            leftIcon={<Play className="w-4 h-4 fill-current" />}
            className="font-bold shadow-md shadow-emerald-600/20"
          >
            Start Cooking Mode
          </Button>
        </div>
      </div>

      {/* 1. HERO HEADER SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-card grid grid-cols-1 md:grid-cols-12">
        {/* Left: High-Res Recipe Image */}
        <div className="md:col-span-5 relative aspect-square md:aspect-auto bg-slate-900 overflow-hidden">
          <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden" />
          <div className="absolute top-4 left-4">
            <MatchTierBadge
              tier={pantryBreakdown.tier}
              score={pantryBreakdown.pantryMatchPercentage}
              size="md"
            />
          </div>
        </div>

        {/* Right: Recipe Metadata & Overview */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {recipe.cuisine}
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                {recipe.difficulty}
              </span>
              {recipe.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              {recipe.title}
            </h1>

            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              {recipe.description}
            </p>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-4 gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Prep</span>
              <span className="text-xs font-black text-slate-800">{recipe.prepTime}m</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Cook</span>
              <span className="text-xs font-black text-slate-800">{recipe.cookTime}m</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Calories</span>
              <span className="text-xs font-black text-slate-800">{recipe.calories} kcal</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Est. Cost</span>
              <span className="text-xs font-black text-emerald-800">₹{recipe.estimatedCost}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. PROMINENT "WHY WE RECOMMEND THIS" EXPLAINABILITY COMPONENT */}
      <WhyThisRecipeCard
        score={pantryBreakdown.pantryMatchPercentage}
        matchReasons={pantryBreakdown.matchReasons}
        expiringIngredientsUsed={pantryBreakdown.expiringIngredientsUsed}
      />

      {/* 3. INGREDIENTS SECTION (FROM PANTRY VS NEED TO BUY) + SERVING SCALER */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Recipe Ingredients</h2>
            <p className="text-xs text-slate-500">
              Partitioned automatically based on your real-time pantry inventory.
            </p>
          </div>

          {/* Dynamic Serving Scaler */}
          <div className="w-full sm:w-auto">
            <ServingScaler servings={servings} onServingsChange={handleServingsChange} />
          </div>
        </div>

        {/* Success Alert if Missing Added to Grocery */}
        {grocerySuccessMessage && (
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{grocerySuccessMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sub-section 1: From Your Pantry */}
          <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>From Your Pantry ({pantryBreakdown.fromPantry.length})</span>
              </h3>
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                Available
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {pantryBreakdown.fromPantry.map((ing, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-white border border-emerald-200/60 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-slate-800">{ing.name}</span>
                  <span className="font-extrabold text-emerald-800">
                    {ing.quantity} {ing.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Sub-section 2: You Need to Buy */}
          <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>You Need to Buy ({pantryBreakdown.needToBuy.length})</span>
              </h3>

              {pantryBreakdown.needToBuy.length > 0 && (
                <button
                  onClick={handleAddMissingToGrocery}
                  disabled={isAddingGrocery}
                  className="text-[11px] font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                >
                  <ShoppingCart className="w-3 h-3" />
                  <span>{isAddingGrocery ? 'Adding...' : 'Add All to Grocery List'}</span>
                </button>
              )}
            </div>

            <div className="space-y-2 pt-1">
              {pantryBreakdown.needToBuy.length === 0 ? (
                <div className="p-4 text-center rounded-xl bg-white border border-amber-200/60 text-xs text-amber-900 font-semibold">
                  🎉 You have 100% of the required ingredients in your pantry!
                </div>
              ) : (
                pantryBreakdown.needToBuy.map((ing, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white border border-amber-200/60 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-800">{ing.name}</span>
                    <span className="font-extrabold text-amber-900">
                      {ing.quantity} {ing.unit}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4. STEP-BY-STEP INSTRUCTIONS WITH TIMERS */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Step-by-Step Cooking Guide
            </h2>
            <p className="text-xs text-slate-500">
              Clear instructions with integrated countdown timers for exact pan timing.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCookingModeOpen(true)}
            leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
          >
            Distraction-Free Mode
          </Button>
        </div>

        <div className="space-y-4">
          {recipe.instructions.map((step) => (
            <div
              key={step.step}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-colors space-y-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {step.step}
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                      {step.instruction}
                    </p>
                    {step.tip && (
                      <p className="text-xs text-amber-800 font-semibold mt-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/50 inline-block">
                        💡 Chef's Tip: {step.tip}
                      </p>
                    )}
                  </div>
                </div>

                {step.timerSeconds ? (
                  <div className="shrink-0">
                    <TimerWidget
                      initialSeconds={step.timerSeconds}
                      stepNumber={step.step}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. SMART INGREDIENT SUBSTITUTIONS */}
      <SubstitutionCard substitutions={recipe.substitutions} />

      {/* 6. ESTIMATED NUTRITION ANALYSIS & DISCLAIMER */}
      <NutritionChart nutrition={recipe.nutrition} />

      {/* 7. YOUTUBE VIDEO TUTORIAL INTEGRATION */}
      <YouTubePlayer videos={tutorialVideos} recipeTitle={recipe.title} />

      {/* FULLSCREEN COOKING MODE MODAL */}
      <CookingModeModal
        isOpen={isCookingModeOpen}
        onClose={() => setIsCookingModeOpen(false)}
        recipe={recipe}
        onFinishCook={handleFinishCooking}
      />
    </div>
  );
}
