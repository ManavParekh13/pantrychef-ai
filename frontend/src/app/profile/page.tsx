'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  ShieldCheck,
  Clock,
  IndianRupee,
  Utensils,
  LogOut,
  Save,
  CheckCircle2,
  Sparkles,
  Plus,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';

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

const CUISINES = ['Indian', 'Italian', 'Mexican', 'Chinese', 'Thai', 'Mediterranean', 'Japanese'];

export default function ProfilePage() {
  const { user, preferences, updatePreferences, logout } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dietary, setDietary] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [cookingTime, setCookingTime] = useState(30);
  const [servingSize, setServingSize] = useState(2);
  const [budget, setBudget] = useState<'Low' | 'Medium' | 'Flexible'>('Medium');
  const [spicePreference, setSpicePreference] = useState<'Mild' | 'Medium' | 'Spicy'>('Medium');
  const [newAllergy, setNewAllergy] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    if (preferences) {
      setDietary(preferences.diet || []);
      setAllergies(preferences.allergies || []);
      setCuisines(preferences.cuisines || []);
      setSkillLevel(preferences.skillLevel || 'Beginner');
      setCookingTime(preferences.preferredCookingTime || 30);
      setServingSize(preferences.defaultServings || 2);
      setBudget(preferences.budget || 'Medium');
      setSpicePreference(preferences.spicePreference || 'Medium');
    }
  }, [user, preferences]);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updatePreferences({
        diet: dietary,
        allergies,
        cuisines,
        skillLevel,
        preferredCookingTime: cookingTime,
        defaultServings: servingSize,
        budget,
        spicePreference,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Kitchen Profile & Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Update your dietary constraints, allergy shields, and default cooking parameters.
          </p>
        </div>

        <button
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Kitchen profile & dietary settings updated successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Account Info */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <User className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">Personal Information</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Email Address</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* 2. Dietary Restrictions */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">Dietary Preferences</h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((item) => {
              const isSelected = dietary.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleDietary(item)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Allergies & Avoidances */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900">Allergies & Prohibited Ingredients</h3>
            <span className="text-xs font-semibold text-rose-600">Strict Safety Filter</span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newAllergy}
              onChange={(e) => setNewAllergy(e.target.value)}
              placeholder="Add allergy (e.g. Peanuts, Shellfish, Lactose)"
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addAllergy}>
              Add
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {allergies.map((a) => (
              <span
                key={a}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold"
              >
                <span>{a}</span>
                <button
                  type="button"
                  onClick={() => removeAllergy(a)}
                  className="hover:text-rose-950"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* 4. Cuisines & Cooking Defaults */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Utensils className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-sm text-slate-900">Cooking Defaults & Skill</h3>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-700 block">Favorite Cuisines</label>
            <div className="flex flex-wrap gap-2">
              {CUISINES.map((c) => {
                const isSelected = cuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-50 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Target Budget</label>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Low">Low (&lt;₹100)</option>
                <option value="Medium">Medium (₹100–₹200)</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Default Servings</label>
              <input
                type="number"
                min="1"
                max="10"
                value={servingSize}
                onChange={(e) => setServingSize(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-2 text-right">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSaving}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save All Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}
