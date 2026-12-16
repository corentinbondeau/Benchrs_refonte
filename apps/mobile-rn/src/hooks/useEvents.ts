import { useState, useCallback, useEffect } from 'react';
import { useEventStore } from '@benchrs/core';

/**
 * Hook for event management operations
 * Handles fetching, creating, updating events and managing availability
 */
export const useEvents = () => {
  const store = useEventStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await store.fetchEvents();
      setEvents(data);
      
      // Filter upcoming events
      const now = new Date();
      const upcoming = data.filter((e) => new Date(e.date) > now);
      setUpcomingEvents(upcoming.sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [store]);

  const createEvent = useCallback(
    async (eventData: any) => {
      try {
        setLoading(true);
        setError(null);
        const newEvent = await store.createEvent(eventData);
        setEvents((prev) => [...prev, newEvent]);
        return newEvent;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create event');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const updateEvent = useCallback(
    async (eventId: string, updates: any) => {
      try {
        setLoading(true);
        setError(null);
        const updated = await store.updateEvent(eventId, updates);
        setEvents((prev) =>
          prev.map((e) => (e.id === eventId ? updated : e))
        );
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update event');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const deleteEvent = useCallback(
    async (eventId: string) => {
      try {
        setLoading(true);
        setError(null);
        await store.deleteEvent(eventId);
        setEvents((prev) => prev.filter((e) => e.id !== eventId));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete event');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const updateAttendance = useCallback(
    async (eventId: string, status: 'attending' | 'maybe' | 'declined') => {
      try {
        setLoading(true);
        setError(null);
        await store.updateAttendance(eventId, status);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update attendance');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [store]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    events,
    upcomingEvents,
    loading,
    error,
    loadEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    updateAttendance,
    clearError,
  };
};
