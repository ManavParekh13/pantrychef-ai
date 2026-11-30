'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Flame, IndianRupee, Heart, ChefHat, ArrowRight, Sparkles } from 'lucide-react';
import { Recipe, RecommendationTier } from '../../types';
import { MatchTierBadge } from '../recommendation/MatchTierBadge';

interface RecipeCardProps {
  recipe: Recipe;
  matchScore?: number;
  tier?: RecommendationTier;
  pantryUsedCount?: number;
  totalRequiredCount?: number;
  onToggleFavorite?: (recipeId: string) => void;
  isFavorite?: boolean;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  matchScore,
  tier = 'HIGH_MATCH',
  pantryUsedCount,
  totalRequiredCount,
  onToggleFavorite,
  isFavorite = false,
}) => {
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <div className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-card transition-all duration-300 overflow-hidden flex flex-col justify-between">
      <div>
        {/* Image & Badges */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            {matchScore !== undefined ? (
              <MatchTierBadge tier={tier} score={matchScore} size="sm" />
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-800 text-[11px] font-bold shadow-xs">
                {recipe.cuisine}
              </span>
            )}

            {onToggleFavorite && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(recipe.id);
                }}
                className={`p-2 rounded-full backdrop-blur-xs transition-transform active:scale-90 ${
                  isFavorite
                    ? 'bg-rose-500 text-white shadow-md'
                    : 'bg-white/80 hover:bg-white text-slate-600 hover:text-rose-500 shadow-xs'
                }`}
                aria-label="Save to favorites"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {/* Bottom Overlay Title Details */}
          <div className="absolute bottom-3 left-3 right-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 block mb-0.5">
              {recipe.cuisine} · {recipe.difficulty}
            </span>
            <h3 className="text-base font-black text-white line-clamp-1 leading-tight">
              {recipe.title}
            </h3>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-3">
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal">
            {recipe.description}
          </p>

          {/* Meta Info Pill Row */}
          <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{totalTime}m</span>
            </div>
            <div className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{recipe.calories} kcal</span>
            </div>
            <div className="flex items-center gap-1 font-semibold text-slate-800">
              <span>₹{recipe.estimatedCost}</span>
            </div>
          </div>

          {/* Pantry Ingredients Used Tag */}
          {pantryUsedCount !== undefined && totalRequiredCount !== undefined && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
              <span className="text-slate-500 font-medium">Pantry Ingredients:</span>
              <span className="font-bold text-emerald-700">
                {pantryUsedCount} of {totalRequiredCount} available
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0">
        <Link
          href={`/recipes/${recipe.id}`}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow-xs group-hover:bg-emerald-600"
        >
          <span>View Recipe & Cook</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
