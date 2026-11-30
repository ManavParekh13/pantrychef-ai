'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChefHat,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Leaf,
  Clock,
  IndianRupee,
  Utensils,
  Refrigerator,
  CheckCircle2,
  CalendarDays,
  ShoppingCart,
  Youtube,
  TrendingUp,
  Flame
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6] text-slate-900 overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Background ambient decorative shapes */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-100/60 via-teal-50/40 to-orange-100/40 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-bold shadow-xs animate-subtle-pulse">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>AI-Powered Kitchen Decision Support & Zero Food Waste</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Turn What You Have Into{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              What You’ll Love.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            AI-powered recipes built around your pantry, dietary preferences, time, and budget. Minimize food waste and cook delicious meals with zero guesswork.
          </p>

          {/* Dual CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={user ? '/dashboard' : '/login'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>{user ? 'Go to Your Kitchen' : 'Get Started Free'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <a
              href="#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-base border border-slate-200 shadow-sm transition-all"
            >
              <span>Explore How It Works</span>
            </a>
          </div>

          {/* Trust stats pill */}
          <div className="pt-6 flex items-center justify-center gap-6 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 10-Factor AI Ranking
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Expiry Rescues
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 100% Free
            </span>
          </div>
        </div>

        {/* Hero Visual Mockup Preview */}
        <div className="mt-14 relative max-w-5xl mx-auto rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-slate-200/80 to-slate-100 border border-slate-200/80 shadow-2xl">
          <div className="rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-inner grid grid-cols-1 md:grid-cols-12 gap-0">
            {/* Left: Pantry Quick Peek */}
            <div className="md:col-span-5 p-6 bg-slate-50 border-r border-slate-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Pantry Scanner</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">14 Available</span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="p-2.5 bg-amber-50 border border-amber-300/80 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🍅</span>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">Tomatoes</span>
                        <span className="text-[10px] text-amber-700 font-semibold">Expires in 2 days</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-900 text-[10px] font-extrabold">Rescue</span>
                  </div>

                  <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🧀</span>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">Fresh Paneer</span>
                        <span className="text-[10px] text-slate-500">250g · High Protein</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">Fresh</span>
                  </div>

                  <div className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🫑</span>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">Capsicum (Bell Pepper)</span>
                        <span className="text-[10px] text-slate-500">2 pcs available</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-600">Fresh</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-3 rounded-xl bg-emerald-900 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-300 font-semibold uppercase block">Smart Decision</span>
                  <span className="text-xs font-extrabold">Cook Paneer Tikka</span>
                </div>
                <span className="text-xs font-bold bg-emerald-600 px-2 py-1 rounded-lg">94% Match</span>
              </div>
            </div>

            {/* Right: Recipe Generated Card */}
            <div className="md:col-span-7 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-bold">
                    ✓ 94% Pantry Match · Ready to Cook
                  </span>
                  <span className="text-xs font-bold text-slate-500">25 min · Beginner</span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-black text-slate-900">
                    Restaurant-Style Paneer Tikka
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Uses your fresh paneer, capsicum, and expiring tomatoes for maximum taste with zero food waste.
                  </p>
                </div>

                {/* Why this recipe teaser */}
                <div className="mt-4 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1.5">
                  <p className="font-bold text-emerald-900 text-[11px]">Why PantryChef Recommends This:</p>
                  <p className="text-emerald-800 text-[11px]">✓ Uses 6 ingredients already in your pantry</p>
                  <p className="text-emerald-800 text-[11px]">✓ Rescues tomatoes expiring in 2 days</p>
                  <p className="text-emerald-800 text-[11px]">✓ 22g protein per serving · Fits ₹140 budget</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Step-by-Step Timer & YouTube Tutorial Included</span>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  Try Live Demo →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (5-STEP PROCESS) */}
      <section id="how-it-works" className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">The Zero-Waste Journey</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              How PantryChef AI Works
            </h2>
            <p className="text-sm text-slate-600">
              5 seamless steps from what is sitting in your fridge to a chef-grade dinner.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              {
                step: '1',
                title: 'Add What You Have',
                desc: 'Type or snap a photo of your groceries to populate your digital pantry.',
                icon: Refrigerator,
              },
              {
                step: '2',
                title: 'Set Preferences',
                desc: 'Dietary goals, allergies, favorite cuisines, and cooking skill levels.',
                icon: ShieldCheck,
              },
              {
                step: '3',
                title: 'Specify Constraints',
                desc: 'Pick your party size, time limit (under 15m to 60m), and budget.',
                icon: Clock,
              },
              {
                step: '4',
                title: '10-Factor AI Match',
                desc: 'Get ranked recipes prioritizing items expiring soon to eliminate waste.',
                icon: Sparkles,
              },
              {
                step: '5',
                title: 'Cook & Enjoy',
                desc: 'Hands-free cooking mode, step timers, nutrition charts, and video guides.',
                icon: Utensils,
              },
            ].map((s, idx) => {
              const Icon = s.icon;
              return (
                <div
                  key={idx}
                  className="relative p-6 rounded-3xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition-all group flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-2xl bg-white text-emerald-600 font-extrabold text-sm flex items-center justify-center border border-slate-200 shadow-xs mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      {s.step}
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 mb-2">{s.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center text-slate-400 group-hover:text-emerald-600 text-xs">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WHY PANTRYCHEF AI? (VALUE PROPOSITION) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600">Built for Real Kitchens</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Why Modern Cooks Choose PantryChef
          </h2>
          <p className="text-sm text-slate-600">
            More than just an AI text generator — a complete culinary operating system.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Reduce Food Waste',
              desc: 'Intelligent expiry engine prioritizes ingredients before they spoil, saving food and money.',
              icon: Leaf,
              color: 'text-emerald-600 bg-emerald-50',
            },
            {
              title: 'Save Serious Money',
              desc: 'Stop ordering takeout when your fridge is full. Save an estimated ₹1,800+ monthly.',
              icon: IndianRupee,
              color: 'text-orange-600 bg-orange-50',
            },
            {
              title: 'Save Cooking Time',
              desc: 'Filter recipes by exact time limits (under 15 min, 30 min) with one-pot options.',
              icon: Clock,
              color: 'text-teal-600 bg-teal-50',
            },
            {
              title: 'Personalized to You',
              desc: 'Respects vegetarian, gluten-free, low carb, and strictly excludes your prohibited allergens.',
              icon: ShieldCheck,
              color: 'text-indigo-600 bg-indigo-50',
            },
            {
              title: 'Smart Substitutions',
              desc: 'Never abandon a recipe because of 1 missing ingredient. Get ratio-accurate culinary swaps.',
              icon: Sparkles,
              color: 'text-amber-600 bg-amber-50',
            },
            {
              title: 'Estimated Nutrition',
              desc: 'Visual macro distributions (protein, carbs, fat, fiber) per serving for healthy balance.',
              icon: TrendingUp,
              color: 'text-rose-600 bg-rose-50',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-card transition-all"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.color} mb-5 shadow-xs`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 mb-2">{card.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FEATURE SHOWCASE */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-extrabold uppercase tracking-wider">
                Full-Stack Food Tech Platform
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Everything You Need For A Smarter Kitchen.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                From grocery optimization to weekly meal planning, hands-free cooking mode, and YouTube video tutorials, PantryChef AI is your personal kitchen co-pilot.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                {[
                  { title: 'Smart Pantry Management', desc: 'Expiry color coding & search' },
                  { title: '10-Factor Ranking Engine', desc: 'Normalized 0-100% score' },
                  { title: 'Hands-Free Cooking Mode', desc: 'Large font & built-in timers' },
                  { title: 'Weekly Meal Planner', desc: 'AI 7-day schedule generator' },
                  { title: 'Smart Grocery Optimizer', desc: 'Bulk savings & missing item auto-add' },
                  { title: 'YouTube Tutorials', desc: 'Curated video guides for every recipe' },
                ].map((feat, fIdx) => (
                  <div key={fIdx} className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <h4 className="font-bold text-xs text-emerald-400">{feat.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Impact Widget Graphic */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-emerald-800 to-teal-950 border border-emerald-500/30 shadow-2xl space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                  <Leaf className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">Sustainability First</h3>
                  <p className="text-xs text-emerald-200/80">Measurable impact on food waste & household budget</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
                  <span className="text-xs text-emerald-300 font-semibold">Average Savings</span>
                  <p className="text-3xl font-black text-white mt-1">₹480+</p>
                  <span className="text-[10px] text-slate-400">Waste avoided per month</span>
                </div>
                <div className="p-4 rounded-2xl bg-black/30 border border-white/10">
                  <span className="text-xs text-teal-300 font-semibold">Ingredients Rescued</span>
                  <p className="text-3xl font-black text-white mt-1">12+</p>
                  <span className="text-[10px] text-slate-400">Items cooked before expiry</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 italic">
                "PantryChef AI transformed our dinner routine. We stopped throwing away wilted herbs and half-used vegetables."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CALL TO ACTION */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-6">
        <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          What’s in your pantry today?
        </h2>
        <p className="text-base text-slate-600 max-w-xl mx-auto">
          Start cooking personalized, zero-waste recipes in seconds with our pre-seeded pantry demo.
        </p>

        <div className="pt-2">
          <Link
            href={user ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-lg shadow-xl shadow-emerald-600/30 transition-all hover:scale-105"
          >
            <ChefHat className="w-6 h-6" />
            <span>Start Cooking Now</span>
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto py-8 bg-white border-t border-slate-100 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <ChefHat className="w-4 h-4 text-emerald-600" />
            <span>PantryChef AI · Production-Quality Food-Tech Platform</span>
          </div>
          <p>© 2026 PantryChef AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
