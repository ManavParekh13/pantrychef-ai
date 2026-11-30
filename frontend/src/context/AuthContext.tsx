'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { User, UserPreferences } from '../types';

interface AuthContextType {
  user: User | null;
  preferences: UserPreferences | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check localStorage on boot
    const storedToken = localStorage.getItem('pantrychef_token');
    const storedUser = localStorage.getItem('pantrychef_user');

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        fetchUserProfile(storedToken);
      } catch (e) {
        setIsLoading(false);
      }
    } else {
      // Default to demo user for seamless interactive experience
      loginDemo().finally(() => setIsLoading(false));
    }
  }, []);

  const fetchUserProfile = async (authToken: string) => {
    try {
      const res = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.data?.user) {
        setUser(res.data.user);
        setPreferences(res.data.preferences);
      }
    } catch (err) {
      console.warn('Could not refresh profile from server, using local cache');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('pantrychef_token', receivedToken);
      localStorage.setItem('pantrychef_user', JSON.stringify(receivedUser));
      await fetchUserProfile(receivedToken);
    } finally {
      setIsLoading(false);
    }
  };

  const loginDemo = async () => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/demo-login');
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('pantrychef_token', receivedToken);
      localStorage.setItem('pantrychef_user', JSON.stringify(receivedUser));
      await fetchUserProfile(receivedToken);
    } catch (e) {
      // Offline fallback mock
      const demoUser: User = {
        id: 'usr_manav_demo_101',
        name: 'Manav',
        email: 'manav@pantrychef.ai',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
      };
      setUser(demoUser);
      setToken('demo_jwt_token_sample');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { token: receivedToken, user: receivedUser } = res.data;
      setToken(receivedToken);
      setUser(receivedUser);
      localStorage.setItem('pantrychef_token', receivedToken);
      localStorage.setItem('pantrychef_user', JSON.stringify(receivedUser));
      await fetchUserProfile(receivedToken);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreferences = async (newPrefs: Partial<UserPreferences>) => {
    try {
      const res = await api.put('/preferences', newPrefs);
      if (res.data?.preferences) {
        setPreferences(res.data.preferences);
      }
    } catch (err) {
      console.error('Failed to update preferences', err);
    }
  };

  const logout = () => {
    localStorage.removeItem('pantrychef_token');
    localStorage.removeItem('pantrychef_user');
    setToken(null);
    setUser(null);
    setPreferences(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        token,
        isLoading,
        login,
        loginDemo,
        register,
        updatePreferences,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
