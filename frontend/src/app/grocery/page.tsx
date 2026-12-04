'use client';

import React, { useState, useEffect } from 'react';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  Sparkles,
  IndianRupee,
  CheckCircle2,
  Info,
  ArrowRight
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { GroceryItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

export default function GroceryPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [summary, setSummary] = useState<any>({
    totalItems: 0,
    completedCount: 0,
    totalEstimatedCost: 0
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizeMessage, setOptimizeMessage] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [category, setCategory] = useState('Vegetables');
  const [estimatedPrice, setEstimatedPrice] = useState('35');

  const fetchGrocery = async () => {
    try {
      const res = await api.get('/grocery');
      setItems(res.data.items || []);
      setSummary(res.data.summary || {});
    } catch (err) {
      console.error('Failed to fetch grocery list:', err);
    }
  };

  useEffect(() => {
    // Wait for the (auto demo) login so the request carries a token.
    if (user) fetchGrocery();
  }, [user]);

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      await api.put(`/grocery/${id}`, { completed: !currentStatus });
      fetchGrocery();
    } catch (err) {
      console.error('Failed to update grocery item:', err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await api.delete(`/grocery/${id}`);
      fetchGrocery();
    } catch (err) {
      console.error('Failed to delete grocery item:', err);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/grocery', {
        ingredientName: name,
        quantity: Number(quantity),
        unit,
        category,
        estimatedPrice: Number(estimatedPrice)
      });
      setName('');
      setIsAddModalOpen(false);
      fetchGrocery();
    } catch (err) {
      console.error('Failed to add grocery item:', err);
    }
  };

  const handleOptimizeList = async () => {
    setIsOptimizing(true);
    try {
      const res = await api.post('/grocery/optimize');
      setItems(res.data.optimizedItems || []);
      setOptimizeMessage(res.data.message || 'Optimized!');
      fetchGrocery();
      setTimeout(() => setOptimizeMessage(null), 5000);
    } catch (err) {
      console.error('Failed to optimize grocery list:', err);
    } finally {
      setIsOptimizing(false);
    }
  };

  // Group by category
  const categorized: Record<string, GroceryItem[]> = {};
  items.forEach((item) => {
    const cat = item.category || 'Other';
    if (!categorized[cat]) categorized[cat] = [];
    categorized[cat].push(item);
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Smart Grocery Optimizer
            </h1>
            <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
              {summary.completedCount || 0} / {items.length} Checked
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Aggregates missing recipe ingredients and consolidates common items for bulk savings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={handleOptimizeList}
            isLoading={isOptimizing}
            leftIcon={<Sparkles className="w-4 h-4 text-emerald-600" />}
          >
            Optimize Grocery List
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Custom Item
          </Button>
        </div>
      </div>

      {/* Optimization Alert */}
      {optimizeMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-3 animate-in fade-in">
          <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{optimizeMessage}</span>
        </div>
      )}

      {/* Cost & Progress Summary Card */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 shadow-card flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Estimated Grocery Total
          </span>
          <h3 className="text-3xl font-black text-white mt-1">
            ₹{summary.totalEstimatedCost || 0}
          </h3>
          <p className="text-xs text-slate-300 mt-1">
            Calculated from {items.length} missing recipe ingredients
          </p>
        </div>

        <div className="w-full sm:w-64 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
            <span>Shopping Progress</span>
            <span>
              {items.length > 0
                ? Math.round(((summary.completedCount || 0) / items.length) * 100)
                : 0}
              %
            </span>
          </div>
          <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{
                width: `${
                  items.length > 0
                    ? ((summary.completedCount || 0) / items.length) * 100
                    : 0
                }%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Categorized Grocery List */}
      {items.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <ShoppingCart className="w-12 h-12 text-emerald-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">Your grocery list is empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When you explore recipes with missing ingredients, click "Add to Grocery List" to automatically gather items here!
          </p>
          <Button variant="primary" size="md" onClick={() => setIsAddModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Item Manually
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(categorized).map(([catName, catItems]) => (
            <div
              key={catName}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>{catName}</span>
                </h3>
                <span className="text-xs font-bold text-slate-400">
                  {catItems.length} items
                </span>
              </div>

              <div className="space-y-2">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleToggleComplete(item.id, item.completed)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      item.completed
                        ? 'bg-slate-50 border-slate-200 opacity-50'
                        : 'bg-white border-slate-200/80 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-colors ${
                          item.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {item.completed && <Check className="w-3.5 h-3.5" />}
                      </div>

                      <div>
                        <span
                          className={`text-xs font-bold block ${
                            item.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.ingredientName}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {item.quantity} {item.unit}
                          {item.recipeSource && ` · For: ${item.recipeSource}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-800">
                        ~₹{item.estimatedPrice || 35}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteItem(item.id);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Item Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Custom Grocery Item"
        subtitle="Add any item to your shopping checklist"
      >
        <form onSubmit={handleAddItem} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Ingredient Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Soy Sauce, Olive Oil, Lemons"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Quantity</label>
              <input
                type="number"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="pcs, bottle, g"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {['Vegetables', 'Dairy', 'Grains', 'Spices', 'Pantry Staples', 'Frozen', 'Other'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Est. Price (₹)</label>
              <input
                type="number"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary" size="md">
              Add to List
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
