'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Users,
  Clock,
  IndianRupee,
  Utensils,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Flame,
  Check,
  Refrigerator
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePantry } from '../../context/PantryContext';
import { Button } from '../../components/ui/Button';
import { api } from '../../lib/api';

export default function WhatCanICookPage() {
  const router = useRouter();
  const { preferences } = useAuth();
  const { items: pantryItems } = usePantry();

  // Selected pantry item IDs (all selected by default)
  const [selectedPantryIds, setSelectedPantryIds] = useState<Set<string>>(new Set());
  const [servings, setServings] = useState<number>(2);
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [budget, setBudget] = useState<'Low' | 'Medium' | 'Flexible'>('Medium');
  const [cuisine, setCuisine] = useState<string>('All');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [mealType, setMealType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert'>('Dinner');
  const [dietary, setDietary] = useState<string[]>(['Vegetarian']);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (pantryItems.length > 0) {
      setSelectedPantryIds(new Set(pantryItems.map((p) => p.id)));
    }
  }, [pantryItems]);

  useEffect(() => {
    if (preferences) {
      if (preferences.defaultServings) setServings(preferences.defaultServings);
      if (preferences.preferredCookingTime) setTimeLimit(preferences.preferredCookingTime);
      if (preferences.budget) setBudget(preferences.budget);
      if (preferences.skillLevel) setSkillLevel(preferences.skillLevel);
      if (preferences.diet) setDietary(preferences.diet);
    }
  }, [preferences]);

  const togglePantryItem = (id: string) => {
    const next = new Set(selectedPantryIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedPantryIds(next);
  };

  const selectAllPantry = () => {
    setSelectedPantryIds(new Set(pantryItems.map((p) => p.id)));
  };

  const deselectAllPantry = () => {
    setSelectedPantryIds(new Set());
  };

  const handleFindRecipes = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        selectedPantryItemIds: Array.from(selectedPantryIds),
        servings,
        timeLimit,
        budget,
        cuisine: cuisine === 'All' ? undefined : cuisine,
        skillLevel,
        mealType,
        dietaryRestrictions: dietary,
      };

      // Call recommendation endpoint
      const res = await api.post('/recommendations', payload);
      // Store session recommendations in sessionStorage
      sessionStorage.setItem('pantrychef_recommendations', JSON.stringify(res.data));
      sessionStorage.setItem('pantrychef_requirements', JSON.stringify(payload));
      router.push('/recipes');
    } catch (err) {
      console.error('Failed to run recommendation engine:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span>10-Factor AI Decision Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          What are you cooking today?
        </h1>
        <p className="text-xs text-slate-500">
          Pick your available ingredients and constraints. We’ll find and rank the best zero-waste recipes for you.
        </p>
      </div>

      <form onSubmit={handleFindRecipes} className="space-y-8">
        {/* 1. SELECT PANTRY INGREDIENTS */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Refrigerator className="w-5 h-5 text-emerald-600" />
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">
                  Select Available Pantry Ingredients ({selectedPantryIds.size} of {pantryItems.length})
                </h3>
                <p className="text-[11px] text-slate-500">Click ingredients to include or exclude from this recipe search</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={selectAllPantry}
                className="text-emerald-700 font-bold hover:underline"
              >
                Select All
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={deselectAllPantry}
                className="text-slate-500 hover:text-slate-900"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {pantryItems.map((item) => {
              const isSelected = selectedPantryIds.has(item.id);
              const daysLeft = Math.ceil(
                (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              const isUrgent = daysLeft <= 3 && daysLeft >= 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePantryItem(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                    isSelected
                      ? isUrgent
                        ? 'bg-amber-100 text-amber-950 border border-amber-400 shadow-xs'
                        : 'bg-emerald-50 text-emerald-900 border border-emerald-300 shadow-xs'
                      : 'bg-slate-50 text-slate-400 border border-slate-200 line-through opacity-60'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-md flex items-center justify-center ${
                      isSelected
                        ? isUrgent
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-600 text-white'
                        : 'border border-slate-300'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                  <span>{item.ingredientName}</span>
                  {isUrgent && (
                    <span className="text-[10px] text-amber-700 font-black bg-amber-200/80 px-1.5 py-0.2 rounded-md">
                      ⚠️ {daysLeft}d
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. COOKING CONSTRAINTS & REQUIREMENTS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Household Size */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" /> How many people?
              </span>
              <span className="text-xs font-black text-emerald-800">{servings} Servings</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setServings(num)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    servings === num
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num === 6 ? '5+' : num}
                </button>
              ))}
            </div>
          </div>

          {/* Time Limit */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" /> How much time?
              </span>
              <span className="text-xs font-black text-emerald-800">≤ {timeLimit} mins</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[15, 30, 45, 60].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimeLimit(t)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition-colors ${
                    timeLimit === t
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t === 60 ? '60m+' : `${t}m`}
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-emerald-600" /> Budget Range
              </span>
              <span className="text-xs font-black text-emerald-800">{budget}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Low', 'Medium', 'Flexible'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    budget === b
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Meal Type */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Utensils className="w-4 h-4 text-emerald-600" /> Meal Type
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {(['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMealType(m)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition-colors ${
                    mealType === m
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Cuisine Filter */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Preferred Cuisine
            </span>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Cuisines (Any)</option>
              <option value="Indian">Indian Cuisine</option>
              <option value="Italian">Italian Cuisine</option>
              <option value="Chinese">Chinese Cuisine</option>
              <option value="Mexican">Mexican Cuisine</option>
              <option value="Thai">Thai Cuisine</option>
              <option value="Mediterranean">Mediterranean</option>
            </select>
          </div>

          {/* Skill Override */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Cooking Skill
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSkillLevel(sk)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                    skillLevel === sk
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PRIMARY SUBMIT BUTTON */}
        <div className="pt-2 text-center">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            leftIcon={<Sparkles className="w-5 h-5" />}
            className="w-full sm:w-auto px-12 py-4 rounded-2xl text-base shadow-lg shadow-emerald-600/30 hover:scale-102 transition-transform"
          >
            Find Recipes & Score Matches
          </Button>
        </div>
      </form>
    </div>
  );
}
