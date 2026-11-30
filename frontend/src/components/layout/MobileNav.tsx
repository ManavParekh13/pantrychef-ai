'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Refrigerator, Sparkles, ShoppingCart, User } from 'lucide-react';

export const MobileNav: React.FC = () => {
  const pathname = usePathname();

  const isAuthOrLanding = pathname === '/login' || pathname === '/register' || pathname === '/onboarding' || pathname === '/';
  if (isAuthOrLanding) return null;

  const NAV_ITEMS = [
    { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Pantry', href: '/pantry', icon: Refrigerator },
    { name: 'Cook', href: '/cook', icon: Sparkles, primary: true },
    { name: 'Grocery', href: '/grocery', icon: ShoppingCart },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-2 safe-area-pb">
      <div className="flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          if (item.primary) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center -mt-5"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 ring-4 ring-white">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold text-emerald-700 mt-1">Cook</span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center p-1.5 transition-colors ${
                isActive ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
