'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChefHat,
  Sparkles,
  ArrowRight,
  Flame,
  AlertTriangle,
  Clock,
  Plus,
  Refrigerator,
  CalendarDays,
  CheckCircle2,
  Heart,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePantry } from '../../context/PantryContext';
import { api } from '../../lib/api';
import { KitchenImpactMetrics, RecommendationResult, Recipe } from '../../types';
import { KitchenImpactWidget } from '../../components/dashboard/KitchenImpactWidget';
import { RecipeCard } from '../../components/recipes/RecipeCard';
import { Button } from '../../components/ui/Button';

export default function DashboardPage() {
  const { user } = useAuth();
  const { items: pantryItems, summary: pantrySummary, isLoading: isPantryLoading } = usePantry();
  const [metrics, setMetrics] = useState<KitchenImpactMetrics>({
    totalIngredientsSaved: 12,
    totalWasteAvoidedCost: 480,
    recipesCookedCount: 8,
    co2SavedKg: 5.4,
    expiringItemsCount: 4,
    expiringSoonItems: []
  });
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        // Fetch recommendations, sustainability metrics, and meal plans concurrently
        const [recsRes, metricsRes, mealPlansRes] = await Promise.allSettled([
          api.post('/recommendations', {}),
          api.get('/sustainability/metrics'),
          api.get('/meal-plan')
        ]);

        if (recsRes.status === 'fulfilled') {
          setRecommendations(recsRes.value.data.allRecommendations || []);
        }
        if (metricsRes.status === 'fulfilled') {
          setMetrics(metricsRes.value.data);
        }
        if (mealPlansRes.status === 'fulfilled') {
          setMealPlans(mealPlansRes.value.data.plans || []);
        }
      } catch (err) {
        console.warn('Dashboard fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    // Wait for the (auto demo) login so the requests carry a token.
    if (user) fetchDashboardData();
  }, [user]);

  const expiringItems = pantryItems.filter((i) => i.status === 'Expiring Soon');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Greeting & Quick Cook Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Kitchen Decision Support
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
            {getGreeting()}, {user?.name || 'Chef'} 👋
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            You have <strong className="text-slate-800 font-bold">{pantryItems.length} ingredients</strong> in your pantry.
            {expiringItems.length > 0 && ` ${expiringItems.length} require quick attention before expiry.`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/pantry">
            <Button variant="outline" size="sm" leftIcon={<Refrigerator className="w-4 h-4" />}>
              Manage Pantry
            </Button>
          </Link>
          <Link href="/cook">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Sparkles className="w-4 h-4" />}
              className="shadow-md shadow-emerald-600/20 font-bold"
            >
              What can I cook right now?
            </Button>
          </Link>
        </div>
      </div>

      {/* 1. YOUR KITCHEN IMPACT (SUSTAINABILITY WIDGET) */}
      <KitchenImpactWidget metrics={metrics} />

      {/* 2. EXPIRING SOON URGENCY CAROUSEL / ALERTS */}
      {expiringItems.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <Flame className="w-4 h-4 animate-bounce" />
              </div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Use Soon Before Expiry ({expiringItems.length} items)
              </h3>
            </div>
            <Link href="/cook" className="text-xs font-bold text-emerald-600 hover:underline">
              Cook with expiring items →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {expiringItems.map((item) => {
              const daysLeft = Math.max(1, Math.ceil((new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/80 flex flex-col justify-between hover:shadow-xs transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-slate-900 block truncate">{item.ingredientName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 text-[10px] font-black shrink-0">
                      {daysLeft}d left
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                    <span>{item.quantity} {item.unit}</span>
                    <span className="text-amber-800 font-semibold">{item.category}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. TOP PERSONALIZED RECOMMENDATIONS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              Recommended For Your Kitchen Today
            </h3>
            <p className="text-xs text-slate-500">
              Ranked with 10-Factor AI scoring to maximize pantry utilization & prevent food waste
            </p>
          </div>
          <Link href="/recipes" className="text-xs font-bold text-emerald-600 hover:underline">
            View All Recipes ({recommendations.length}) →
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-slate-200">
            <p className="text-xs text-slate-500">Generating personalized recipes...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.slice(0, 3).map((rec) => (
              <RecipeCard
                key={rec.recipe.id}
                recipe={rec.recipe}
                matchScore={rec.score}
                tier={rec.tier}
                pantryUsedCount={rec.pantryIngredientsUsed.length}
                totalRequiredCount={rec.recipe.ingredients.filter((i) => !i.optional).length}
              />
            ))}
          </div>
        )}
      </div>

      {/* 4. LOWER GRID: PANTRY SUMMARY & WEEKLY MEAL PLAN TEASER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pantry Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Refrigerator className="w-5 h-5 text-emerald-600" />
                <h4 className="font-bold text-sm text-slate-900">Pantry Overview</h4>
              </div>
              <Link href="/pantry" className="text-xs text-emerald-600 font-bold hover:underline">
                View All
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {Object.entries(pantrySummary.categoriesCount || {}).map(([cat, count]) => (
                <div key={cat} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{cat}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full"
                        style={{ width: `${Math.min(100, (count / pantryItems.length) * 100)}%` }}
                      />
                    </div>
                    <span className="font-bold text-slate-900 w-5 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <Link
              href="/pantry"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Ingredients</span>
            </Link>
          </div>
        </div>

        {/* Weekly Meal Plan Teaser */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-emerald-600" />
                <h4 className="font-bold text-sm text-slate-900">Upcoming Meal Plan</h4>
              </div>
              <Link href="/meal-planner" className="text-xs text-emerald-600 font-bold hover:underline">
                Full 7-Day Plan →
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {mealPlans.slice(0, 3).map((plan, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                      {plan.mealType}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        {plan.recipe?.title || 'Planned Meal'}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {plan.notes || 'Balanced nutrition'}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/recipes/${plan.recipeId}`}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                  >
                    View
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Optimized for food shelf-life & zero waste</span>
            <Link
              href="/meal-planner"
              className="font-bold text-emerald-600 hover:underline"
            >
              Generate Next Week
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
