'use client';

import React, { useState } from 'react';
import { Camera, Upload, Sparkles, Check, CheckCircle2, AlertCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { usePantry } from '../../context/PantryContext';

interface VisionScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VisionScanModal: React.FC<VisionScanModalProps> = ({ isOpen, onClose }) => {
  const { addItem, scanImage } = usePantry();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [detectedItems, setDetectedItems] = useState<any[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [scanned, setScanned] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setError(null);
      setScanned(false);
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setError('Please choose a JPEG, PNG or WebP image.');
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setError('Image must be 4 MB or smaller.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setDetectedItems([]);
      setSelectedIndices(new Set());
    }
  };

  const handleRunScan = async () => {
    if (!selectedFile) return;
    setIsScanning(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      const results = await scanImage(formData);
      setDetectedItems(results);
      setScanned(true);
      // Pre-tick only confident detections; the user confirms before anything is added.
      setSelectedIndices(new Set(results.map((r: any, idx: number) => (r.confidence >= 0.6 ? idx : -1)).filter((i: number) => i >= 0)));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsScanning(false);
    }
  };

  const toggleSelect = (idx: number) => {
    const next = new Set(selectedIndices);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedIndices(next);
  };

  const handleImportSelected = async () => {
    setIsImporting(true);
    try {
      for (const idx of Array.from(selectedIndices)) {
        const item = detectedItems[idx];
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + (item.expiryDays || 5));

        await addItem({
          ingredientName: item.name,
          quantity: item.quantity || 1,
          unit: item.unit || 'pcs',
          category: item.category || 'Vegetables',
          expiryDate: expiryDate.toISOString(),
          notes: `Added from photo scan (model confidence ${Math.round(item.confidence * 100)}%)`
        });
      }
      onClose();
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Vision AI Pantry Scanner"
      subtitle="Snap or upload a photo of your fridge or grocery receipt to auto-detect ingredients"
      maxWidth="xl"
    >
      <div className="space-y-5">
        {/* Upload Zone */}
        {!previewUrl ? (
          <div className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-3xl p-8 text-center transition-colors bg-slate-50/50">
            <div className="w-14 h-14 mx-auto rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 shadow-sm">
              <Camera className="w-7 h-7" />
            </div>
            <h4 className="font-extrabold text-sm text-slate-900">Upload Grocery or Fridge Photo</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              The photo is sent to Google Gemini to list the food it sees. You review the list before anything is added. JPEG, PNG or WebP, up to 4 MB.
            </p>
            <div className="mt-5 flex justify-center">
              <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all">
                <Upload className="w-4 h-4" />
                <span>Choose Image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Image Preview */}
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-900 border border-slate-200">
              <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
              {isScanning && (
                <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-xs flex flex-col items-center justify-center text-white">
                  <Sparkles className="w-8 h-8 text-emerald-400 animate-spin mb-2" />
                  <p className="text-sm font-extrabold">Vision AI Scanning Produce...</p>
                  <p className="text-xs text-emerald-300/80 mt-1">Identifying items and shelf life</p>
                </div>
              )}
            </div>

            {detectedItems.length === 0 && !isScanning && !scanned && (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setPreviewUrl(null);
                    setSelectedFile(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Change Image
                </button>
                <Button variant="primary" size="sm" onClick={handleRunScan} leftIcon={<Sparkles className="w-4 h-4" />}>
                  Analyze with Vision AI
                </Button>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {scanned && !error && detectedItems.length === 0 && (
          <p className="text-xs text-slate-500 text-center">No food items were recognised in this photo. Try a clearer, closer shot.</p>
        )}

        {/* Detected Items List */}
        {detectedItems.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Detected Ingredients ({detectedItems.length}) — check before adding</span>
              </h5>
              <span className="text-[11px] text-slate-500">
                {selectedIndices.size} of {detectedItems.length} selected
              </span>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {detectedItems.map((item, idx) => {
                const isChecked = selectedIndices.has(idx);

                return (
                  <div
                    key={idx}
                    onClick={() => toggleSelect(idx)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-emerald-50/80 border-emerald-300'
                        : 'bg-white border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-lg flex items-center justify-center border transition-colors ${
                          isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">{item.name}</span>
                        <span className="text-[11px] text-slate-500">
                          {item.quantity} {item.unit} · {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {Math.round(item.confidence * 100)}% confidence
                      </span>
                      <span className="text-[10px] text-amber-700 font-semibold block mt-0.5">
                        ~{item.expiryDays}d shelf life
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button onClick={onClose} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                Cancel
              </button>
              <Button
                variant="primary"
                size="md"
                onClick={handleImportSelected}
                isLoading={isImporting}
                disabled={selectedIndices.size === 0}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                Add {selectedIndices.size} Items to Pantry
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
