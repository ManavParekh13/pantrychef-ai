'use client';

import React from 'react';
import { Users, Minus, Plus } from 'lucide-react';

interface ServingScalerProps {
  servings: number;
  onServingsChange: (newServings: number) => void;
  min?: number;
  max?: number;
}

export const ServingScaler: React.FC<ServingScalerProps> = ({
  servings,
  onServingsChange,
  min = 1,
  max = 12,
}) => {
  const handleDecrement = () => {
    if (servings > min) onServingsChange(servings - 1);
  };

  const handleIncrement = () => {
    if (servings < max) onServingsChange(servings + 1);
  };

  return (
    <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-white text-slate-700 flex items-center justify-center border border-slate-200 shadow-xs">
          <Users className="w-4 h-4 text-emerald-600" />
        </div>
        <div>
          <span className="text-xs font-bold text-slate-900 block">Serving Size</span>
          <span className="text-[11px] text-slate-500">Auto-scales all ingredient quantities</span>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200 shadow-xs">
        <button
          onClick={handleDecrement}
          disabled={servings <= min}
          className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Decrease servings"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <span className="font-extrabold text-sm text-slate-900 w-6 text-center">
          {servings}
        </span>

        <button
          onClick={handleIncrement}
          disabled={servings >= max}
          className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Increase servings"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
