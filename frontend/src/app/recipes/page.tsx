'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Flame,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
  Plus
} from 'lucide-react';
import { api } from '../../lib/api';
import { RecipeCard } from '../../components/recipes/RecipeCard';
import { RecommendationResult } from '../../types';
import { Button } from '../../components/ui/Button';

export default function RecipesPage() {
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [activeTier, setActiveTier] = useState<'All' | 'HIGH_MATCH' | 'PARTIAL_MATCH' | 'CREATIVE_FALLBACK'>('All');
  const [search, setSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      // Check if session requirements exist from /cook page
      const sessionData = sessionStorage.getItem('pantrychef_recommendations');
      if (sessionData) {
        const parsed = JSON.parse(sessionData);
        setRecommendations(parsed.allRecommendations || []);
      } else {
        const res = await api.post('/recommendations', {});
        setRecommendations(res.data.allRecommendations || []);
      }
    } catch (err) {
      console.warn('Failed to load recommendations:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleSynthesizeAIRecipe = async () => {
    setIsGeneratingAI(true);
    try {
      const res = await api.post('/recipes/generate', {});
      if (res.data?.recipe) {
        // Reload recommendations with fresh AI recipe included
        const recsRes = await api.post('/recommendations', { forceCreativeAI: true });
        setRecommendations(recsRes.data.allRecommendations || []);
      }
    } catch (err) {
      console.error('Failed to generate AI recipe:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Filter recipes
  const filtered = recommendations.filter((rec) => {
    const matchesTier = activeTier === 'All' || rec.tier === activeTier;
    const matchesSearch =
      rec.recipe.title.toLowerCase().includes(search.toLowerCase()) ||
      rec.recipe.description.toLowerCase().includes(search.toLowerCase()) ||
      rec.recipe.cuisine.toLowerCase().includes(search.toLowerCase());
    const matchesCuisine = selectedCuisine === 'All' || rec.recipe.cuisine.toLowerCase() === selectedCuisine.toLowerCase();

    return matchesTier && matchesSearch && matchesCuisine;
  });

  const highMatches = recommendations.filter((r) => r.tier === 'HIGH_MATCH');
  const partialMatches = recommendations.filter((r) => r.tier === 'PARTIAL_MATCH');
  const creativeMatches = recommendations.filter((r) => r.tier === 'CREATIVE_FALLBACK');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Recommended Recipes
            </h1>
            <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
              {recommendations.length} Results
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Personalized recipes ranked by pantry availability, shelf life urgency, and dietary preferences.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/cook">
            <Button variant="outline" size="sm" leftIcon={<RotateCcw className="w-4 h-4" />}>
              Adjust Constraints
            </Button>
          </Link>
          <Button
            variant="warmth"
            size="sm"
            onClick={handleSynthesizeAIRecipe}
            isLoading={isGeneratingAI}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Synthesize New AI Recipe
          </Button>
        </div>
      </div>

      {/* 3-Tier Match Filter Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTier('All')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTier === 'All'
              ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75">All Matches</span>
          <span className="text-xl font-black mt-1 block">{recommendations.length}</span>
          <span className="text-[11px] opacity-70 mt-0.5 block">Complete kitchen library</span>
        </button>

        <button
          onClick={() => setActiveTier('HIGH_MATCH')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTier === 'HIGH_MATCH'
              ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
              : 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider block opacity-90">High Match</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <span className="text-xl font-black mt-1 block">{highMatches.length}</span>
          <span className="text-[11px] opacity-80 mt-0.5 block">Ready to cook from pantry</span>
        </button>

        <button
          onClick={() => setActiveTier('PARTIAL_MATCH')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTier === 'PARTIAL_MATCH'
              ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
              : 'bg-amber-50 text-amber-950 border-amber-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider block opacity-90">Partial Match</span>
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <span className="text-xl font-black mt-1 block">{partialMatches.length}</span>
          <span className="text-[11px] opacity-80 mt-0.5 block">Needs 1–2 more ingredients</span>
        </button>

        <button
          onClick={() => setActiveTier('CREATIVE_FALLBACK')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            activeTier === 'CREATIVE_FALLBACK'
              ? 'bg-teal-800 text-white border-teal-800 shadow-sm'
              : 'bg-teal-50 text-teal-950 border-teal-200 hover:border-teal-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider block opacity-90">Creative AI</span>
            <Sparkles className="w-4 h-4 text-teal-400 shrink-0" />
          </div>
          <span className="text-xl font-black mt-1 block">{creativeMatches.length}</span>
          <span className="text-[11px] opacity-80 mt-0.5 block">Custom synthesized recipes</span>
        </button>
      </div>

      {/* Search & Cuisine Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-white rounded-2xl border border-slate-200/80">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes by name, ingredient, or style..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar">
          {['All', 'Indian', 'Italian', 'Chinese', 'Fusion'].map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCuisine(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCuisine === c
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <Sparkles className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No matching recipes found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search filter, or click below to generate a custom recipe with our AI Chef!
          </p>
          <Button variant="primary" size="md" onClick={handleSynthesizeAIRecipe} isLoading={isGeneratingAI}>
            Synthesize Custom AI Recipe
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((rec) => (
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
  );
}
