import { useState, useCallback, useEffect } from 'react';
import { useTeamStore } from '@benchrs/core';

/**
 * Hook for team management operations
 * Handles fetching, creating, updating teams and managing members
 */
export const useTeams = () => {
  const store = useTeamStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await store.fetchTeams();
      setTeams(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teams');
    } finally {
      setLoading(false);
    }
  }, [store]);

  const createTeam = useCallback(
    async (name: string, sport: string, description?: string) => {
      try {
        setLoading(true);
        setError(null);
        const newTeam = await store.createTeam({
          name,
          sport,
          description,
        });
        setTeams((prev) => [...prev, newTeam]);
        return newTeam;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create team');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const updateTeam = useCallback(
    async (teamId: string, updates: any) => {
      try {
        setLoading(true);
        setError(null);
        const updated = await store.updateTeam(teamId, updates);
        setTeams((prev) =>
          prev.map((t) => (t.id === teamId ? updated : t))
        );
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update team');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const deleteTeam = useCallback(
    async (teamId: string) => {
      try {
        setLoading(true);
        setError(null);
        await store.deleteTeam(teamId);
        setTeams((prev) => prev.filter((t) => t.id !== teamId));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete team');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const addTeamMember = useCallback(
    async (teamId: string, memberId: string) => {
      try {
        setLoading(true);
        setError(null);
        await store.addTeamMember(teamId, memberId);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add member');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const removeTeamMember = useCallback(
    async (teamId: string, memberId: string) => {
      try {
        setLoading(true);
        setError(null);
        await store.removeTeamMember(teamId, memberId);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to remove member');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    teams,
    loading,
    error,
    loadTeams,
    createTeam,
    updateTeam,
    deleteTeam,
    addTeamMember,
    removeTeamMember,
    clearError,
  };
};
