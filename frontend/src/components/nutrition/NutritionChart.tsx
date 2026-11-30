'use client';

import React from 'react';
import { Activity, Info } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { MacroNutrition } from '../../types';

interface NutritionChartProps {
  nutrition: MacroNutrition;
}

export const NutritionChart: React.FC<NutritionChartProps> = ({ nutrition }) => {
  const chartData = [
    { name: 'Protein', value: nutrition.protein, unit: 'g', color: '#10B981' },
    { name: 'Carbs', value: nutrition.carbs, unit: 'g', color: '#F59E0B' },
    { name: 'Fat', value: nutrition.fat, unit: 'g', color: '#F97316' },
    { name: 'Fiber', value: nutrition.fiber, unit: 'g', color: '#06B6D4' },
    { name: 'Sugar', value: nutrition.sugar, unit: 'g', color: '#EC4899' },
  ];

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Estimated Nutrition</h3>
            <p className="text-xs font-semibold text-emerald-700">Per Serving Breakdown</p>
          </div>
        </div>

        {/* Calories Highlight Card */}
        <div className="text-right px-4 py-2 bg-emerald-50 border border-emerald-200/60 rounded-2xl">
          <span className="text-xl font-black text-emerald-800">{nutrition.calories}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block -mt-1">kcal</span>
        </div>
      </div>

      {/* Macro Grid Badges */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
        {chartData.map((item, idx) => (
          <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl text-center">
            <span className="text-[11px] font-semibold text-slate-500 block">{item.name}</span>
            <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
              {item.value} <span className="text-xs font-medium text-slate-500">{item.unit}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Visual Bar Distribution */}
      <div className="mt-6 h-40 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value: any, name: any, item: any) => [`${value} ${item.payload.unit}`, name]}
              contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Approximate Disclaimer */}
      <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-start gap-2 text-slate-500 text-xs leading-relaxed">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <p className="text-[11px]">
          <strong className="font-semibold text-slate-700">Disclaimer:</strong> Nutrition values are approximate and may vary based on exact ingredients, brands, cooking methods, and portion quantities.
        </p>
      </div>
    </div>
  );
};
