import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { RecommendationTier } from '../../types';

interface MatchTierBadgeProps {
  tier: RecommendationTier;
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export const MatchTierBadge: React.FC<MatchTierBadgeProps> = ({
  tier,
  score,
  size = 'md',
}) => {
  if (tier === 'HIGH_MATCH') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-xs ${
          size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>{score}% Match · Ready to Cook</span>
      </span>
    );
  }

  if (tier === 'PARTIAL_MATCH') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-300 shadow-xs ${
          size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
        }`}
      >
        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>{score}% Match · Needs 1-2 Items</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-800 border border-teal-300 shadow-xs ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
    >
      <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0 animate-pulse" />
      <span>Creative AI Recipe</span>
    </span>
  );
};
