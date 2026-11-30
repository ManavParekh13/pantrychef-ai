'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChefHat,
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  Clock,
  IndianRupee,
  Users,
  Flame,
  AlertCircle,
  Plus,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';

export default function OnboardingPage() {
  const router = useRouter();
  const { updatePreferences } = useAuth();
  const [step, setStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [dietary, setDietary] = useState<string[]>(['Vegetarian']);
  const [cuisines, setCuisines] = useState<string[]>(['Indian', 'Italian', 'Mexican']);
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [cookingTime, setCookingTime] = useState(30);
  const [servingSize, setServingSize] = useState(2);
  const [budget, setBudget] = useState<'Low' | 'Medium' | 'Flexible'>('Medium');
  const [spicePreference, setSpicePreference] = useState<'Mild' | 'Medium' | 'Spicy'>('Medium');
  const [allergies, setAllergies] = useState<string[]>(['Peanuts']);
  const [newAllergy, setNewAllergy] = useState('');

  const DIETARY_OPTIONS = [
    'Vegetarian',
    'Vegan',
    'Jain',
    'Gluten-Free',
    'Dairy-Free',
    'High Protein',
    'Low Carb',
    'No Added Sugar',
  ];

  const CUISINE_OPTIONS = [
    'Indian',
    'Italian',
    'Mexican',
    'Chinese',
    'Thai',
    'Mediterranean',
    'Continental',
    'Japanese',
    'Korean',
  ];

  const toggleDietary = (item: string) => {
    if (dietary.includes(item)) setDietary(dietary.filter((d) => d !== item));
    else setDietary([...dietary, item]);
  };

  const toggleCuisine = (item: string) => {
    if (cuisines.includes(item)) setCuisines(cuisines.filter((c) => c !== item));
    else setCuisines([...cuisines, item]);
  };

  const addAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()]);
      setNewAllergy('');
    }
  };

  const removeAllergy = (item: string) => {
    setAllergies(allergies.filter((a) => a !== item));
  };

  const handleFinish = async () => {
    setIsSaving(true);
    try {
      await updatePreferences({
        diet: dietary,
        cuisines,
        skillLevel,
        preferredCookingTime: cookingTime,
        defaultServings: servingSize,
        budget,
        spicePreference,
        allergies,
      });
      router.push('/dashboard');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="w-full bg-white rounded-3xl border border-slate-200/80 shadow-card p-6 sm:p-10 space-y-8">
        {/* Progress Stepper */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Step {step} of 5</span>
            <span className="text-emerald-700 uppercase tracking-wider font-extrabold">
              {step === 1 && 'Dietary Preferences'}
              {step === 2 && 'Cuisine Affinities'}
              {step === 3 && 'Cooking Skill'}
              {step === 4 && 'Time & Budget'}
              {step === 5 && 'Allergies & Exclusions'}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all duration-300 rounded-full"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: DIETARY */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-slate-900">What are your dietary preferences?</h2>
              <p className="text-xs text-slate-500 mt-1">Select all that apply to personalize your recipe recommendations.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {DIETARY_OPTIONS.map((opt) => {
                const isSelected = dietary.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleDietary(opt)}
                    className={`p-3.5 rounded-2xl border text-xs font-bold transition-all text-center flex flex-col items-center justify-center gap-2 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs scale-[1.02]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: CUISINES */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Which cuisines do you love most?</h2>
              <p className="text-xs text-slate-500 mt-1">We'll prioritize flavor profiles and seasonings from these cuisines.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {CUISINE_OPTIONS.map((c) => {
                const isSelected = cuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`p-4 rounded-2xl border text-xs font-bold transition-all text-left flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span>{c}</span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: COOKING SKILL */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-slate-900">What’s your cooking skill level?</h2>
              <p className="text-xs text-slate-500 mt-1">This helps us calibrate recipe complexity, techniques, and prep steps.</p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                {
                  level: 'Beginner',
                  title: 'Beginner Cook',
                  desc: 'Comfortable with chopping, boiling, simple pans, and easy one-pot meals (under 5 steps).',
                },
                {
                  level: 'Intermediate',
                  title: 'Intermediate Cook',
                  desc: 'Comfortable with spice tempering, roasting, sauces, timing multiple pans together.',
                },
                {
                  level: 'Advanced',
                  title: 'Advanced Culinary Enthusiast',
                  desc: 'Love intricate recipes, artisanal plating, marinades, breadmaking, and complex flavors.',
                },
              ].map((s) => {
                const isSelected = skillLevel === s.level;
                return (
                  <button
                    key={s.level}
                    type="button"
                    onClick={() => setSkillLevel(s.level as any)}
                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-xs ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{s.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: TIME & BUDGET PREFERENCES */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Your Cooking Defaults</h2>
              <p className="text-xs text-slate-500 mt-1">Set your standard cooking speed, budget, and spice preferences.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              {/* Preferred Time */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-600" /> Default Time Limit
                  </span>
                  <span className="text-xs font-extrabold text-emerald-800">{cookingTime} mins</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="60"
                  step="5"
                  value={cookingTime}
                  onChange={(e) => setCookingTime(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              {/* Default Servings */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600" /> Household Size
                  </span>
                  <span className="text-xs font-extrabold text-emerald-800">{servingSize} People</span>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setServingSize(num)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        servingSize === num ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget Range */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4 text-emerald-600" /> Target Budget
                </span>
                <div className="flex gap-2">
                  {(['Low', 'Medium', 'Flexible'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        budget === b ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spice Level */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-orange-500" /> Spice Preference
                </span>
                <div className="flex gap-2">
                  {(['Mild', 'Medium', 'Spicy'] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpicePreference(sp)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        spicePreference === sp ? 'bg-orange-600 text-white border-orange-600' : 'bg-white border-slate-200'
                      }`}
                    >
                      {sp}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: ALLERGIES & AVOIDED INGREDIENTS */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Allergies & Avoidances</h2>
              <p className="text-xs text-slate-500 mt-1">
                Our AI safety layer strictly excludes any recipes containing these ingredients.
              </p>
            </div>

            <form onSubmit={addAllergy} className="flex gap-2 pt-2">
              <input
                type="text"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                placeholder="e.g. Peanuts, Shellfish, Lactose, Mushrooms"
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
              <Button type="submit" variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                Add
              </Button>
            </form>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Exclusions:</span>
              <div className="flex flex-wrap gap-2">
                {allergies.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
                  >
                    <span>{a}</span>
                    <button
                      type="button"
                      onClick={() => removeAllergy(a)}
                      className="hover:text-rose-950 p-0.5 rounded-full hover:bg-rose-100"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
              💡 Common suggestions: <button type="button" onClick={() => !allergies.includes('Peanuts') && setAllergies([...allergies, 'Peanuts'])} className="text-emerald-700 font-semibold underline">Peanuts</button>, <button type="button" onClick={() => !allergies.includes('Lactose') && setAllergies([...allergies, 'Lactose'])} className="text-emerald-700 font-semibold underline">Lactose</button>, <button type="button" onClick={() => !allergies.includes('Shellfish') && setAllergies([...allergies, 'Shellfish'])} className="text-emerald-700 font-semibold underline">Shellfish</button>, <button type="button" onClick={() => !allergies.includes('Soy') && setAllergies([...allergies, 'Soy'])} className="text-emerald-700 font-semibold underline">Soy</button>
            </div>
          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Back
          </Button>

          {step < 5 ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setStep(step + 1)}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleFinish}
              isLoading={isSaving}
              rightIcon={<Sparkles className="w-4 h-4" />}
            >
              Create My Kitchen Profile & Go to Dashboard
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
