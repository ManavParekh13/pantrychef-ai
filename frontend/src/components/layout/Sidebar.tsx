'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Refrigerator,
  Sparkles,
  BookOpen,
  CalendarDays,
  ShoppingCart,
  Heart,
  Settings,
  Leaf
} from 'lucide-react';
import { usePantry } from '../../context/PantryContext';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Pantry', href: '/pantry', icon: Refrigerator, badge: 'pantryCount' },
  { name: 'What Can I Cook?', href: '/cook', icon: Sparkles, highlight: true },
  { name: 'Discover Recipes', href: '/recipes', icon: BookOpen },
  { name: 'Meal Planner', href: '/meal-planner', icon: CalendarDays },
  { name: 'Grocery List', href: '/grocery', icon: ShoppingCart },
  { name: 'Favorites', href: '/favorites', icon: Heart },
  { name: 'Kitchen Profile', href: '/profile', icon: Settings },
];

export const Sidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({
  isOpen = false,
  onClose,
}) => {
  const pathname = usePathname();
  const { summary } = usePantry();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-100 p-4 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } overflow-y-auto`}
      >
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 shadow-xs'
                    : item.highlight
                    ? 'text-emerald-700 hover:bg-emerald-50/60 font-bold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-1.5 rounded-xl ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : item.highlight
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{item.name}</span>
                </div>

                {item.badge === 'pantryCount' && summary.totalIngredients > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                    {summary.totalIngredients}
                  </span>
                )}
                {item.highlight && (
                  <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider rounded-md bg-emerald-600 text-white">
                    AI
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Food Waste Impact Summary in Sidebar */}
        <div className="mt-8 p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-200/50">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
            <Leaf className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Zero-Waste Kitchen</span>
          </div>
          <p className="text-[11px] text-emerald-700/80 mt-1 leading-relaxed">
            {summary.expiringSoonCount > 0
              ? `You have ${summary.expiringSoonCount} item${summary.expiringSoonCount > 1 ? 's' : ''} expiring soon. Cook today to avoid food waste!`
              : 'All your pantry items are currently fresh!'}
          </p>
        </div>
      </aside>
    </>
  );
};
