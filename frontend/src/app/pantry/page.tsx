'use client';

import React, { useState } from 'react';
import {
  Refrigerator,
  Plus,
  Camera,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Flame,
  ArrowUpDown
} from 'lucide-react';
import { usePantry } from '../../context/PantryContext';
import { PantryItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { VisionScanModal } from '../../components/pantry/VisionScanModal';

const CATEGORIES = [
  'All',
  'Vegetables',
  'Fruits',
  'Dairy',
  'Grains',
  'Pulses',
  'Spices',
  'Meat',
  'Pantry Staples',
  'Frozen',
  'Other',
];

const UNITS = ['pcs', 'g', 'kg', 'ml', 'l', 'tbsp', 'tsp', 'cups', 'bunch', 'bottle'];

export default function PantryPage() {
  const { items, summary, addItem, updateItem, deleteItem } = usePantry();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isVisionModalOpen, setIsVisionModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [category, setCategory] = useState('Vegetables');
  const [expiryDate, setExpiryDate] = useState('');
  const [brand, setBrand] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openAddModal = () => {
    setName('');
    setQuantity('1');
    setUnit('pcs');
    setCategory('Vegetables');
    // Default 7 days from now
    const d = new Date();
    d.setDate(d.getDate() + 7);
    setExpiryDate(d.toISOString().split('T')[0]);
    setBrand('');
    setNotes('');
    setEditingItem(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: PantryItem) => {
    setEditingItem(item);
    setName(item.ingredientName);
    setQuantity(item.quantity.toString());
    setUnit(item.unit);
    setCategory(item.category);
    setExpiryDate(new Date(item.expiryDate).toISOString().split('T')[0]);
    setBrand(item.brand || '');
    setNotes(item.notes || '');
    setIsAddModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await updateItem(editingItem.id, {
          ingredientName: name,
          quantity: Number(quantity),
          unit,
          category,
          expiryDate,
          brand,
          notes,
        });
      } else {
        await addItem({
          ingredientName: name,
          quantity: Number(quantity),
          unit,
          category,
          expiryDate,
          brand,
          notes,
        });
      }
      setIsAddModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.ingredientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              My Smart Pantry
            </h1>
            <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
              {items.length} Ingredients
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track shelf life, manage inventory, and feed real-time ingredients to the AI recommendation engine.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="md"
            onClick={() => setIsVisionModalOpen(true)}
            leftIcon={<Camera className="w-4 h-4 text-emerald-600" />}
          >
            Scan with Vision AI
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Ingredient
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by ingredient, brand, or notes..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {['All', 'Expiring Soon', 'Fresh'].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                  selectedStatus === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {st === 'Expiring Soon' ? '⚠️ Expiring Soon' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Pantry Inventory Grid */}
      {filteredItems.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
            <Refrigerator className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Your pantry is empty</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Add a few ingredients or scan your fridge photo, and we'll show you what delicious zero-waste recipes you can cook!
            </p>
          </div>
          <Button variant="primary" size="md" onClick={openAddModal} leftIcon={<Plus className="w-4 h-4" />}>
            Add Ingredients
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const daysLeft = Math.ceil(
              (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );

            const isExpiringSoon = daysLeft <= 3 && daysLeft >= 0;
            const isExpired = daysLeft < 0;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-3xl border transition-all duration-200 bg-white flex flex-col justify-between hover:shadow-card group ${
                  isExpiringSoon
                    ? 'border-amber-300 ring-1 ring-amber-300/40 bg-amber-50/20'
                    : isExpired
                    ? 'border-rose-300 bg-rose-50/20'
                    : 'border-slate-200/80 hover:border-emerald-300'
                }`}
              >
                <div>
                  {/* Category & Status Header */}
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {item.category}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 ${
                        isExpiringSoon
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : isExpired
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isExpiringSoon && <Flame className="w-3 h-3 text-amber-600 animate-pulse" />}
                      {isExpiringSoon ? `${daysLeft}d left` : isExpired ? 'Expired' : 'Fresh'}
                    </span>
                  </div>

                  {/* Ingredient Name & Quantity */}
                  <div className="mt-2">
                    <h3 className="text-base font-extrabold text-slate-900 truncate">
                      {item.ingredientName}
                    </h3>
                    <p className="text-xs font-black text-emerald-800 mt-0.5">
                      {item.quantity} {item.unit}
                    </p>
                    {item.brand && (
                      <p className="text-[11px] text-slate-500 mt-0.5">Brand: {item.brand}</p>
                    )}
                    {item.notes && (
                      <p className="text-[11px] text-slate-400 italic mt-1 line-clamp-1">{item.notes}</p>
                    )}
                  </div>
                </div>

                {/* Bottom Expiry Date & Action Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(item.expiryDate).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>

                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                      aria-label="Edit ingredient"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete ingredient"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Ingredient Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingItem ? 'Edit Ingredient' : 'Add Ingredient to Pantry'}
        subtitle="Manage shelf life and quantities to optimize your kitchen recommendations"
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Ingredient Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g. Tomatoes, Fresh Paneer, Basmati Rice"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Quantity *</label>
              <input
                type="number"
                step="any"
                min="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Unit *</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Brand / Variety (Optional)</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Amul, Organic Farm, Everest"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Use for curry or salad"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary" size="md" isLoading={isSubmitting}>
              {editingItem ? 'Update Ingredient' : 'Add to Pantry'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Vision AI Scanner Modal */}
      <VisionScanModal
        isOpen={isVisionModalOpen}
        onClose={() => setIsVisionModalOpen(false)}
      />
    </div>
  );
}
