'use client';

import React from 'react';
import { Leaf, IndianRupee, Sparkles, TrendingUp, AlertTriangle } from 'lucide-react';
import { KitchenImpactMetrics } from '../../types';

interface KitchenImpactWidgetProps {
  metrics: KitchenImpactMetrics;
}

export const KitchenImpactWidget: React.FC<KitchenImpactWidgetProps> = ({ metrics }) => {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-7 shadow-elevated relative overflow-hidden">
      {/* Subtle background glow effect */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-inner">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight text-white">Your Kitchen Impact</h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 text-[10px] font-extrabold uppercase tracking-wider">
                Sustainability Score
              </span>
            </div>
            <p className="text-xs text-emerald-200/70 mt-0.5">
              Empowering zero-waste cooking & intelligent budget optimization
            </p>
          </div>
        </div>

        {metrics.expiringItemsCount > 0 && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{metrics.expiringItemsCount} items need attention</span>
          </div>
        )}
      </div>

      {/* Metric Cards Grid */}
      <div className="relative z-10 mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Food Waste Saved in ₹ */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
            <IndianRupee className="w-4 h-4" />
            <span>Waste Avoided</span>
          </div>
          <p className="text-2xl font-black text-white mt-2">
            ₹{metrics.totalWasteAvoidedCost}
          </p>
          <span className="text-[11px] text-emerald-200/60 mt-0.5 block">Estimated savings</span>
        </div>

        {/* Metric 2: Ingredients Rescued */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-2 text-teal-400 text-xs font-bold">
            <Leaf className="w-4 h-4" />
            <span>Items Rescued</span>
          </div>
          <p className="text-2xl font-black text-white mt-2">
            {metrics.totalIngredientsSaved} <span className="text-xs font-medium text-teal-200">items</span>
          </p>
          <span className="text-[11px] text-teal-200/60 mt-0.5 block">Cooked before expiry</span>
        </div>

        {/* Metric 3: Recipes Generated */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-2 text-orange-400 text-xs font-bold">
            <Sparkles className="w-4 h-4" />
            <span>Pantry Meals</span>
          </div>
          <p className="text-2xl font-black text-white mt-2">
            {metrics.recipesCookedCount} <span className="text-xs font-medium text-orange-200">meals</span>
          </p>
          <span className="text-[11px] text-orange-200/60 mt-0.5 block">Cooked from pantry</span>
        </div>

        {/* Metric 4: CO2 Offset */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs hover:bg-white/10 transition-colors">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
            <TrendingUp className="w-4 h-4" />
            <span>CO₂ Reduced</span>
          </div>
          <p className="text-2xl font-black text-white mt-2">
            {metrics.co2SavedKg} <span className="text-xs font-medium text-cyan-200">kg</span>
          </p>
          <span className="text-[11px] text-cyan-200/60 mt-0.5 block">Food footprint offset</span>
        </div>
      </div>
    </div>
  );
};
