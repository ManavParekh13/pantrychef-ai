'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { PantryItem } from '../types';
import { useAuth } from './AuthContext';

interface PantrySummary {
  totalIngredients: number;
  expiringSoonCount: number;
  expiredCount: number;
  categoriesCount: Record<string, number>;
}

interface PantryContextType {
  items: PantryItem[];
  summary: PantrySummary;
  isLoading: boolean;
  fetchPantry: (params?: { search?: string; category?: string; status?: string }) => Promise<void>;
  addItem: (item: Partial<PantryItem>) => Promise<void>;
  updateItem: (id: string, updates: Partial<PantryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  scanImage: (formData: FormData) => Promise<any[]>;
}

const PantryContext = createContext<PantryContextType | undefined>(undefined);

export const PantryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState<PantryItem[]>([]);
  const [summary, setSummary] = useState<PantrySummary>({
    totalIngredients: 0,
    expiringSoonCount: 0,
    expiredCount: 0,
    categoriesCount: {}
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchPantry = useCallback(async (params?: { search?: string; category?: string; status?: string }) => {
    setIsLoading(true);
    try {
      const res = await api.get('/pantry', { params });
      setItems(res.data.items || []);
      setSummary(res.data.summary || {
        totalIngredients: 0,
        expiringSoonCount: 0,
        expiredCount: 0,
        categoriesCount: {}
      });
    } catch (err) {
      console.warn('Failed to fetch pantry items, using demo fallback:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchPantry();
    }
  }, [user, fetchPantry]);

  const addItem = async (item: Partial<PantryItem>) => {
    try {
      await api.post('/pantry', item);
      await fetchPantry();
    } catch (err) {
      console.error('Failed to add pantry item:', err);
      throw err;
    }
  };

  const updateItem = async (id: string, updates: Partial<PantryItem>) => {
    try {
      await api.put(`/pantry/${id}`, updates);
      await fetchPantry();
    } catch (err) {
      console.error('Failed to update pantry item:', err);
      throw err;
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await api.delete(`/pantry/${id}`);
      await fetchPantry();
    } catch (err) {
      console.error('Failed to delete pantry item:', err);
      throw err;
    }
  };

  // Sends the photo to the backend vision model. Errors are thrown with the
  // server's message so the modal can show them; nothing is added here.
  const scanImage = async (formData: FormData) => {
    try {
      const res = await api.post('/pantry/scan-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000
      });
      return res.data.detectedIngredients || [];
    } catch (err: any) {
      throw new Error(err?.response?.data?.error || 'Could not analyse the image. Please try again.');
    }
  };

  return (
    <PantryContext.Provider
      value={{
        items,
        summary,
        isLoading,
        fetchPantry,
        addItem,
        updateItem,
        deleteItem,
        scanImage
      }}
    >
      {children}
    </PantryContext.Provider>
  );
};

export const usePantry = () => {
  const context = useContext(PantryContext);
  if (!context) {
    throw new Error('usePantry must be used within a PantryProvider');
  }
  return context;
};
