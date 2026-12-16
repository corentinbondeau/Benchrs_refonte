/**
 * Team Store - Zustand store for team management
 * Handles team data, members, events, stats
 */

import { create } from 'zustand';
import { Team, Event, TeamMember } from '@benchrs/shared';

export interface TeamStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  goalsFor: number;
  goalsAgainst: number;
  winRate: number;
}

interface TeamState {
  currentTeam: Team | null;
  members: TeamMember[];
  events: Event[];
  stats: TeamStats | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentTeam: (team: Team) => void;
  loadTeam: (teamId: string) => Promise<void>;
  updateTeam: (data: any) => Promise<void>;

  loadMembers: (teamId: string) => Promise<void>;
  addMember: (userId: string, role: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;

  loadEvents: (teamId: string) => Promise<void>;
  createEvent: (data: any) => Promise<Event>;
  updateEvent: (eventId: string, data: any) => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;

  loadStats: (teamId: string) => Promise<void>;

  clearError: () => void;
}

export const useTeamStore = create<TeamState>((set, get) => ({
  currentTeam: null,
  members: [],
  events: [],
  stats: null,
  isLoading: false,
  error: null,

  setCurrentTeam: (team: Team) => set({ currentTeam: team }),

  loadTeam: async (teamId: string) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: GET /api/teams/:teamId
      const mockTeam: Team = {
        id: teamId,
        name: 'Sample Team',
        accountType: 'team',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set({ currentTeam: mockTeam, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  updateTeam: async (data) => {
    // TODO: PUT /api/teams/:teamId
    if (get().currentTeam) {
      set({ currentTeam: { ...get().currentTeam!, ...data } });
    }
  },

  loadMembers: async (teamId: string) => {
    try {
      // TODO: GET /api/teams/:teamId/members
      set({ members: [] });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addMember: async (userId: string, role: string) => {
    // TODO: POST /api/teams/:teamId/members
    const newMember: TeamMember = {
      id: 'temp-' + Date.now(),
      teamId: get().currentTeam!.id,
      userId,
      role: role as any,
      joinedAt: new Date(),
    };
    set({ members: [...get().members, newMember] });
  },

  removeMember: async (memberId: string) => {
    // TODO: DELETE /api/teams/:teamId/members/:memberId
    set({ members: get().members.filter(m => m.id !== memberId) });
  },

  loadEvents: async (teamId: string) => {
    try {
      // TODO: GET /api/teams/:teamId/events
      set({ events: [] });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  createEvent: async (data) => {
    // TODO: POST /api/teams/:teamId/events
    const newEvent: Event = {
      id: 'temp-' + Date.now(),
      teamId: get().currentTeam!.id,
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

  loadStats: async (teamId: string) => {
    // TODO: GET /api/teams/:teamId/stats
    set({ stats: null });
  },

  clearError: () => set({ error: null }),
}));
