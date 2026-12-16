import { useState, useCallback, useRef, useEffect } from 'react';
import { RealmManager } from '../db/realm';

/**
 * Hook for Realm database operations
 * Manages local data persistence and sync state
 */
export const useRealm = () => {
  const [synced, setSynced] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeRealm();
    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, []);

  const initializeRealm = useCallback(async () => {
    try {
      await RealmManager.initialize();
      setSynced(true);
      setSyncError(null);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to initialize Realm');
    }
  }, []);

  const getTeams = useCallback(() => {
    try {
      return RealmManager.getTeams();
    } catch (err) {
      console.error('Error getting teams:', err);
      return [];
    }
  }, []);

  const getTeamMembers = useCallback((teamId: string) => {
    try {
      return RealmManager.getTeamMembers(teamId);
    } catch (err) {
      console.error('Error getting team members:', err);
      return [];
    }
  }, []);

  const getEvents = useCallback(() => {
    try {
      return RealmManager.getEvents();
    } catch (err) {
      console.error('Error getting events:', err);
      return [];
    }
  }, []);

  const getTeamEvents = useCallback((teamId: string) => {
    try {
      return RealmManager.getTeamEvents(teamId);
    } catch (err) {
      console.error('Error getting team events:', err);
      return [];
    }
  }, []);

  const saveTeam = useCallback(async (teamData: any) => {
    try {
      RealmManager.saveTeam(teamData);
      setSyncError(null);
      setLastSyncTime(new Date());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save team');
      throw err;
    }
  }, []);

  const saveEvent = useCallback(async (eventData: any) => {
    try {
      RealmManager.saveEvent(eventData);
      setSyncError(null);
      setLastSyncTime(new Date());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save event');
      throw err;
    }
  }, []);

  const deleteTeam = useCallback(async (teamId: string) => {
    try {
      RealmManager.deleteTeam(teamId);
      setSyncError(null);
      setLastSyncTime(new Date());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to delete team');
      throw err;
    }
  }, []);

  const clearData = useCallback(async () => {
    try {
      RealmManager.clearAll();
      setSyncError(null);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to clear data');
      throw err;
    }
  }, []);

  return {
    synced,
    syncError,
    lastSyncTime,
    getTeams,
    getTeamMembers,
    getEvents,
    getTeamEvents,
    saveTeam,
    saveEvent,
    deleteTeam,
    clearData,
  };
};
