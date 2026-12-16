import { useState, useCallback, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';

/**
 * Hook for managing sync engine
 * Handles bi-directional sync between local Realm and remote backend
 */
export const useSyncEngine = (enabled = true) => {
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [pendingChanges, setPendingChanges] = useState(0);
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    if (!enabled) return;

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [enabled]);

  const handleAppStateChange = useCallback((newState: AppStateStatus) => {
    if (newState === 'active') {
      // App came to foreground - sync data
      performSync();
    }
    setAppState(newState);
  }, []);

  const performSync = useCallback(async () => {
    if (!enabled) return;

    try {
      setSyncing(true);
      setSyncError(null);

      // Simulate sync operations
      // In production, this would:
      // 1. Upload pending local changes
      // 2. Download remote updates
      // 3. Resolve conflicts
      // 4. Update local database

      await new Promise((resolve) => setTimeout(resolve, 1000));

      setLastSync(new Date());
      setPendingChanges(0);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  }, [enabled]);

  const queueChange = useCallback(() => {
    setPendingChanges((prev) => prev + 1);
  }, []);

  const clearError = useCallback(() => setSyncError(null), []);

  return {
    syncing,
    syncError,
    lastSync,
    pendingChanges,
    appState,
    performSync,
    queueChange,
    clearError,
  };
};
