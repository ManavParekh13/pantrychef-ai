import React from 'react';
import { Sparkles, CheckCircle, ShieldCheck, Flame, Clock, IndianRupee } from 'lucide-react';

interface WhyThisRecipeCardProps {
  score: number;
  matchReasons: string[];
  expiringIngredientsUsed?: string[];
}

export const WhyThisRecipeCard: React.FC<WhyThisRecipeCardProps> = ({
  score,
  matchReasons,
  expiringIngredientsUsed = [],
}) => {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-50 border border-emerald-200/80 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-emerald-200/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-slate-900">Why We Recommend This</h4>
            <p className="text-[11px] text-emerald-800 font-medium">10-Factor AI Decision Reasoning</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xl font-black text-emerald-700">{score}%</span>
          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Pantry Match</p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {matchReasons.map((reason, idx) => (
          <div key={idx} className="flex items-start gap-2.5">
            <div className="mt-0.5 rounded-full bg-emerald-100 text-emerald-700 p-0.5 shrink-0">
              <CheckCircle className="w-3.5 h-3.5" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {reason}
            </p>
          </div>
        ))}

        {expiringIngredientsUsed.length > 0 && (
          <div className="mt-3 p-2.5 rounded-xl bg-amber-500/15 border border-amber-300/60 flex items-center gap-2 text-amber-900 text-xs font-semibold">
            <Flame className="w-4 h-4 text-amber-600 shrink-0 animate-bounce" />
            <span>Rescues: {expiringIngredientsUsed.join(', ')} before expiry!</span>
          </div>
        )}
      </div>
    </div>
  );
};
