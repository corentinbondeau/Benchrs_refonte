import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '@benchrs/core';
import * as SecureStore from 'expo-secure-store';

/**
 * Hook for authentication operations
 * Manages login, logout, token refresh, and password reset
 */
export const useAuth = () => {
  const { user, isAuthenticated, login, logout, register } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      try {
        setLoading(true);
        setError(null);
        await login(email, password);
        // Store credentials securely
        await SecureStore.setItemAsync('auth_email', email);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Login failed');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [login]
  );

  const handleLogout = useCallback(async () => {
    try {
      setLoading(true);
      await logout();
      await SecureStore.deleteItemAsync('auth_email');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logout failed');
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const handleRegister = useCallback(
    async (email: string, password: string, name: string) => {
      try {
        setLoading(true);
        setError(null);
        await register(email, password, name);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Registration failed');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [register]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login: handleLogin,
    logout: handleLogout,
    register: handleRegister,
    clearError,
  };
};
