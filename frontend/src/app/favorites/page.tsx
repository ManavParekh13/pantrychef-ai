'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Search, Clock, Flame, ArrowRight, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Recipe } from '../../types';
import { Button } from '../../components/ui/Button';

export default function FavoritesPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchFavorites = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/favorites');
      setFavorites(res.data.favorites || []);
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Wait for the (auto demo) login so the request carries a token.
    if (user) fetchFavorites();
  }, [user]);

  const handleRemoveFavorite = async (recipeId: string) => {
    try {
      await api.post('/favorites/toggle', { recipeId });
      setFavorites(favorites.filter((f) => f.id !== recipeId));
    } catch (err) {
      console.error('Failed to remove favorite:', err);
    }
  };

  const filtered = favorites.filter((f) =>
    f.title.toLowerCase().includes(search.toLowerCase()) ||
    f.cuisine.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Favorite Recipes
            </h1>
            <span className="px-3 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold text-xs">
              {favorites.length} Saved
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Your saved go-to recipes for quick kitchen reference and one-click cooking.
          </p>
        </div>

        <Link href="/recipes">
          <Button variant="outline" size="md">
            Discover More Recipes
          </Button>
        </Link>
      </div>

      {/* Search Input */}
      {favorites.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved recipes..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      )}

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-4">
          <Heart className="w-12 h-12 text-rose-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No favorite recipes yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any recipe card to save it here for fast cooking!
          </p>
          <Link href="/recipes">
            <Button variant="primary" size="md">
              Browse Recipes
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((recipe) => (
            <div
              key={recipe.id}
              className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-card transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={() => handleRemoveFavorite(recipe.id)}
                      className="p-2 rounded-full bg-white/90 text-rose-500 hover:bg-rose-50 shadow-xs transition-colors"
                      aria-label="Remove from favorites"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {recipe.cuisine}
                    </span>
                    <span className="text-[11px] text-slate-400">· {recipe.difficulty}</span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 line-clamp-1">
                    {recipe.title}
                  </h3>

                  <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {recipe.prepTime + recipe.cookTime}m
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      {recipe.calories} kcal
                    </span>
                    <span className="font-bold text-slate-800">
                      ₹{recipe.estimatedCost}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Link
                  href={`/recipes/${recipe.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  <span>Cook Again</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
