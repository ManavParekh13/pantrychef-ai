'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Sparkles,
  Plus,
  Trash2,
  ChefHat,
  ArrowRight,
  Clock,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { MealPlanItem, Recipe } from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner'];

export default function MealPlannerPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<MealPlanItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedMealType, setSelectedMealType] = useState('Dinner');
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchMealPlansAndRecipes = async () => {
    setIsLoading(true);
    try {
      const [plansRes, recipesRes] = await Promise.all([
        api.get('/meal-plan'),
        api.get('/recipes')
      ]);
      setPlans(plansRes.data.plans || []);
      setRecipes(recipesRes.data.recipes || []);
      if (recipesRes.data.recipes && recipesRes.data.recipes.length > 0) {
        setSelectedRecipeId(recipesRes.data.recipes[0].id);
      }
    } catch (err) {
      console.error('Failed to load meal planner:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Wait for the (auto demo) login so the request carries a token.
    if (user) fetchMealPlansAndRecipes();
  }, [user]);

  const handleGenerateWeek = async () => {
    setIsGenerating(true);
    try {
      const res = await api.post('/meal-plan/generate');
      setPlans(res.data.schedule || []);
    } catch (err) {
      console.error('Failed to generate weekly plan:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dayIndex = DAYS.indexOf(selectedDay);
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + dayIndex);

      await api.post('/meal-plan', {
        date: targetDate.toISOString(),
        mealType: selectedMealType,
        recipeId: selectedRecipeId,
        notes: `Scheduled for ${selectedDay} ${selectedMealType}`
      });
      await fetchMealPlansAndRecipes();
      setIsAddModalOpen(false);
    } catch (err) {
      console.error('Failed to schedule meal:', err);
    }
  };

  const handleDeletePlan = async (id: string) => {
    try {
      await api.delete(`/meal-plan/${id}`);
      setPlans(plans.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete meal plan:', err);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Weekly Meal Planner
            </h1>
            <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
              7 Days Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Organize breakfasts, lunches, and dinners around your expiring pantry ingredients to eliminate waste.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Single Meal
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={handleGenerateWeek}
            isLoading={isGenerating}
            leftIcon={<Sparkles className="w-4 h-4" />}
            className="shadow-md shadow-emerald-600/20"
          >
            Generate My Week (AI)
          </Button>
        </div>
      </div>

      {/* 7-Day Interactive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {DAYS.map((day, dIdx) => {
          const dayPlans = plans.filter((p) => {
            const planDayIndex = new Date(p.date).getDay();
            // Convert Sunday=0 to our Monday-based index
            const adjustedDay = planDayIndex === 0 ? 6 : planDayIndex - 1;
            return adjustedDay === dIdx;
          });

          return (
            <div
              key={day}
              className="bg-white rounded-3xl border border-slate-200/80 p-4 shadow-sm flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-colors"
            >
              <div>
                {/* Day Header */}
                <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-900">{day}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {dayPlans.length} meals
                  </span>
                </div>

                {/* Meals in Day */}
                <div className="mt-3 space-y-2.5">
                  {MEAL_TYPES.map((mType) => {
                    const meal = dayPlans.find((p) => p.mealType === mType);

                    return (
                      <div
                        key={mType}
                        className={`p-2.5 rounded-2xl border transition-all ${
                          meal
                            ? 'bg-slate-50 border-slate-200/80 hover:border-emerald-300'
                            : 'border-dashed border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                          {mType}
                        </span>

                        {meal ? (
                          <div className="mt-1">
                            <Link
                              href={`/recipes/${meal.recipeId}`}
                              className="text-xs font-bold text-slate-900 hover:text-emerald-600 line-clamp-1 block"
                            >
                              {meal.recipe?.title || 'Planned Dish'}
                            </Link>

                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-[10px] text-slate-500">
                                ~{meal.recipe ? meal.recipe.prepTime + meal.recipe.cookTime : 25}m
                              </span>
                              <button
                                onClick={() => handleDeletePlan(meal.id)}
                                className="text-slate-400 hover:text-rose-600 p-0.5"
                                aria-label="Remove meal"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedDay(day);
                              setSelectedMealType(mType);
                              setIsAddModalOpen(true);
                            }}
                            className="mt-1 w-full py-1 text-[11px] font-semibold text-slate-400 hover:text-emerald-600 flex items-center justify-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Day Bottom Note */}
              <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center font-medium">
                {dIdx === 0 ? 'Prioritizes Expiring Items' : 'Balanced Nutrition'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Single Meal Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule a Meal"
        subtitle="Add a recipe to your weekly nutrition calendar"
      >
        <form onSubmit={handleAddMeal} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Day of Week</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Meal Slot</label>
              <select
                value={selectedMealType}
                onChange={(e) => setSelectedMealType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Select Recipe</label>
            <select
              value={selectedRecipeId}
              onChange={(e) => setSelectedRecipeId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.cuisine} · {r.prepTime + r.cookTime}m)
                </option>
              ))}
            </select>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary" size="md">
              Save to Planner
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
