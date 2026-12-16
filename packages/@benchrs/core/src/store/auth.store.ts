/**
 * Auth Store - Zustand store for authentication
 * Manages user login, logout, and account type determination
 */

import { create } from 'zustand';
import { apiClient } from '@benchrs/data';

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  accountType: 'club' | 'team';
  role: string;
  photoURL?: string;
}

interface AuthState {
  currentUser: AuthUser | null;
  token: string | null;
  accountType: 'club' | 'team' | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, accountType: 'club' | 'team', name: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  token: null,
  accountType: null,
  isLoading: false,
  error: null,

  initializeAuth: async () => {
    // Check localStorage for cached token and user
    const cached = localStorage?.getItem('benchrs_auth');
    if (cached) {
      try {
        const auth = JSON.parse(cached);
        set({ currentUser: auth.user, token: auth.token, accountType: auth.accountType });
      } catch (e) {
        // Ignore parse errors
      }
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.login(email, password);
      const { uid, name, accountType, role, token } = response.data;
      
      const user: AuthUser = { uid, email, name, accountType, role };
      set({ currentUser: user, token, accountType, isLoading: false });
      
      // Cache in localStorage
      if (localStorage) {
        localStorage.setItem('benchrs_auth', JSON.stringify({ user, token, accountType }));
      }
    } catch (error: any) {
      set({ error: error.message || 'Login failed', isLoading: false });
      throw error;
    }
  },

  register: async (email: string, password: string, accountType: 'club' | 'team', name: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.register(email, password, accountType, name);
      const { uid, token } = response.data;
      
      const user: AuthUser = { uid, email, name, accountType, role: 'owner' };
      set({ currentUser: user, token, accountType, isLoading: false });
      
      // Cache in localStorage
      if (localStorage) {
        localStorage.setItem('benchrs_auth', JSON.stringify({ user, token, accountType }));
      }
    } catch (error: any) {
      set({ error: error.message || 'Registration failed', isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiClient.logout();
    } catch (error) {
      // Continue logout even if API fails
    }
    set({ currentUser: null, token: null, accountType: null, isLoading: false });
    
    // Clear localStorage
    if (localStorage) {
      localStorage.removeItem('benchrs_auth');
    }
  },

  clearError: () => set({ error: null }),
}));
