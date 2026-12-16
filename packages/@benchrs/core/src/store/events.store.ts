/**
 * Events Store - Zustand store for event management
 */

import { create } from 'zustand';
import { Event } from '@benchrs/shared';

export interface EventAvailability {
  userId: string;
  availability: 'dispo' | 'pas_dispo' | 'incertain';
  respondedAt: Date;
  absenceReason?: string;
}

interface EventState {
  events: Event[];
  currentEvent: Event | null;
  availability: EventAvailability[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadEvents: (teamId: string) => Promise<void>;
  loadEventDetail: (eventId: string) => Promise<void>;
  setCurrentEvent: (event: Event) => void;

  createEvent: (data: any) => Promise<Event>;
  updateEvent: (eventId: string, data: any) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;

  loadAvailability: (eventId: string) => Promise<void>;
  setAvailability: (eventId: string, status: string) => Promise<void>;

  clearError: () => void;
}

export const useEventStore = create<EventState>((set, get) => ({
  events: [],
  currentEvent: null,
  availability: [],
  isLoading: false,
  error: null,

  loadEvents: async (teamId: string) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: GET /api/teams/:teamId/events
      set({ events: [], isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  loadEventDetail: async (eventId: string) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: GET /api/events/:eventId
      set({ currentEvent: null, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  setCurrentEvent: (event: Event) => set({ currentEvent: event }),

  createEvent: async (data) => {
    // TODO: POST /api/events
    const newEvent: Event = {
      id: 'temp-' + Date.now(),
      teamId: data.teamId,
      type: data.type,
      title: data.title,
      eventDate: new Date(data.eventDate),
      location: data.location,
      opponent: data.opponent,
      status: 'upcoming',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    set({ events: [newEvent, ...get().events] });
    return newEvent;
  },

  updateEvent: async (eventId: string, data) => {
    // TODO: PUT /api/events/:eventId
    const events = get().events.map(e => e.id === eventId ? { ...e, ...data } : e);
    set({ events });
  },

  deleteEvent: async (eventId: string) => {
    // TODO: DELETE /api/events/:eventId
    set({ events: get().events.filter(e => e.id !== eventId) });
  },

  loadAvailability: async (eventId: string) => {
    // TODO: GET /api/events/:eventId/availability
    set({ availability: [] });
  },

  setAvailability: async (eventId: string, status: string) => {
    // TODO: POST /api/events/:eventId/availability
    // Local update
  },

  clearError: () => set({ error: null }),
}));
