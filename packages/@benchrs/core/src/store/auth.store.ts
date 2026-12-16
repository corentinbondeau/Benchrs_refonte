/**
 * Auth Store - Zustand store for authentication
 * Manages user login, logout, and account type determination
 */

import { create } from 'zustand';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  mode: 'club' | 'team';

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, accountType: 'club' | 'team', name: string) => Promise<void>;
  logout: () => Promise<void>;
  getMode: () => 'club' | 'team';
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  mode: 'team',

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      // Firebase login (to be implemented in Phase 2)
      // const result = await signInWithEmailAndPassword(auth, email, password);
      // const token = await result.user.getIdToken();
      
      // TODO: Fetch user profile from API
      
      set({
        // user: result.user,
        // token,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (email: string, password: string, accountType: 'club' | 'team', name: string) => {
    set({ isLoading: true });
    try {
      // Firebase register + profile creation (to be implemented in Phase 2)
      
      set({
        isLoading: false,
        mode: accountType,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    // Firebase logout (to be implemented in Phase 2)
    set({ user: null, token: null, mode: 'team', isLoading: false });
  },

  getMode: () => get().mode,
}));
