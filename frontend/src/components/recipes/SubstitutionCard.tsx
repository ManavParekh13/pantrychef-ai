import React from 'react';
import { ArrowRight, Sparkles, Check } from 'lucide-react';
import { Substitution } from '../../types';

interface SubstitutionCardProps {
  substitutions: Substitution[];
}

export const SubstitutionCard: React.FC<SubstitutionCardProps> = ({ substitutions }) => {
  if (!substitutions || substitutions.length === 0) return null;

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-extrabold text-base text-slate-900">Smart Ingredient Substitutions</h3>
          <p className="text-xs text-slate-500">Missing something? Swap with pantry items without losing flavor</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {substitutions.map((sub, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/60 hover:border-amber-300/80 transition-all"
          >
            {/* Header: Original -> Replacement */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/60 text-xs font-bold">
                Missing: {sub.original}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Use: {sub.replacement}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 ml-auto">
                Ratio: {sub.ratio}
              </span>
            </div>

            {/* Impact Details */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-slate-100">
                <span className="font-bold text-slate-700 block text-[11px]">Taste Impact</span>
                <span className="text-slate-600 text-[11px] mt-0.5 block">{sub.tasteImpact}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-slate-100">
                <span className="font-bold text-slate-700 block text-[11px]">Texture Impact</span>
                <span className="text-slate-600 text-[11px] mt-0.5 block">{sub.textureImpact}</span>
              </div>
            </div>

            {/* Dietary tags */}
            {sub.dietaryFit && sub.dietaryFit.length > 0 && (
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                {sub.dietaryFit.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
