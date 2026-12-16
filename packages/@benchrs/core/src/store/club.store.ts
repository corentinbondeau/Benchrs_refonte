/**
 * Club Store - Zustand store for club management
 * Handles club data, teams, members, licenses, financials
 */

import { create } from 'zustand';
import { Club, Team, ClubMember } from '@benchrs/shared';

export interface Licence {
  id: string;
  playerId?: string;
  clubId: string;
  licenceNumber: string;
  category: string;
  validFrom: Date;
  expiresAt: Date;
  status: 'valid' | 'expired' | 'pending';
  createdAt: Date;
}

export interface FinancialTransaction {
  id: string;
  clubId: string;
  type: 'license_fee' | 'training' | 'match' | 'other';
  amount: number;
  currency: string;
  description: string;
  relatedPlayerId?: string;
  relatedTeamId?: string;
  status: 'pending' | 'paid' | 'cancelled';
  dueDate: Date;
  paidDate?: Date;
  createdAt: Date;
}

interface ClubState {
  currentClub: Club | null;
  teams: Team[];
  members: ClubMember[];
  licences: Licence[];
  financials: FinancialTransaction[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentClub: (club: Club) => void;
  loadClub: (clubId: string) => Promise<void>;
  createTeam: (data: { name: string; colorPrimary?: string; colorSecondary?: string }) => Promise<Team>;
  updateTeam: (teamId: string, data: any) => Promise<void>;
  deleteTeam: (teamId: string) => Promise<void>;

  addMember: (userId: string, role: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;

  loadLicences: (clubId: string) => Promise<void>;
  addLicence: (data: any) => Promise<void>;
  renewLicence: (licenceId: string) => Promise<void>;

  loadFinancials: (clubId: string) => Promise<void>;
  addTransaction: (data: any) => Promise<void>;

  clearError: () => void;
}

export const useClubStore = create<ClubState>((set, get) => ({
  currentClub: null,
  teams: [],
  members: [],
  licences: [],
  financials: [],
  isLoading: false,
  error: null,

  setCurrentClub: (club: Club) => set({ currentClub: club }),

  loadClub: async (clubId: string) => {
    set({ isLoading: true, error: null });
    try {
      // TODO: Fetch from API /api/clubs/:clubId
      const mockClub: Club = {
        id: clubId,
        name: 'Sample Club',
        website: 'https://example.com',
        email: 'club@example.com',
        phone: '+33612345678',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // TODO: Fetch teams, members, licences
      set({
        currentClub: mockClub,
        teams: [],
        members: [],
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createTeam: async (data) => {
    set({ isLoading: true });
    try {
      // TODO: POST /api/clubs/:clubId/teams
      const newTeam: Team = {
        id: 'temp-' + Date.now(),
        clubId: get().currentClub?.id,
        name: data.name,
        accountType: 'club',
        colorPrimary: data.colorPrimary,
        colorSecondary: data.colorSecondary,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      set({
        teams: [...get().teams, newTeam],
        isLoading: false,
      });
      return newTeam;
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateTeam: async (teamId: string, data) => {
    // TODO: PUT /api/clubs/:clubId/teams/:teamId
    const teams = get().teams.map(t => t.id === teamId ? { ...t, ...data } : t);
    set({ teams });
  },

  deleteTeam: async (teamId: string) => {
    // TODO: DELETE /api/clubs/:clubId/teams/:teamId
    set({ teams: get().teams.filter(t => t.id !== teamId) });
  },

  addMember: async (userId: string, role: string) => {
    // TODO: POST /api/clubs/:clubId/members
    const newMember: ClubMember = {
      id: 'temp-' + Date.now(),
      clubId: get().currentClub!.id,
      userId,
      role: role as any,
      affiliatedAt: new Date(),
    };
    set({ members: [...get().members, newMember] });
  },

  removeMember: async (memberId: string) => {
    // TODO: DELETE /api/clubs/:clubId/members/:memberId
    set({ members: get().members.filter(m => m.id !== memberId) });
  },

  loadLicences: async (clubId: string) => {
    // TODO: GET /api/clubs/:clubId/licences
    set({ licences: [] });
  },

  addLicence: async (data) => {
    // TODO: POST /api/clubs/:clubId/licences
    const newLicence: Licence = {
      id: 'temp-' + Date.now(),
      clubId: get().currentClub!.id,
      licenceNumber: data.licenceNumber,
      category: data.category,
      validFrom: new Date(data.validFrom),
      expiresAt: new Date(data.expiresAt),
      status: 'pending',
      createdAt: new Date(),
    };
    set({ licences: [...get().licences, newLicence] });
  },

  renewLicence: async (licenceId: string) => {
    // TODO: PUT /api/clubs/:clubId/licences/:licenceId/renew
    const licences = get().licences.map(l =>
      l.id === licenceId ? { ...l, status: 'valid' as const } : l
    );
    set({ licences });
  },

  loadFinancials: async (clubId: string) => {
    // TODO: GET /api/clubs/:clubId/financials
    set({ financials: [] });
  },

  addTransaction: async (data) => {
    // TODO: POST /api/clubs/:clubId/transactions
    const newTransaction: FinancialTransaction = {
      id: 'temp-' + Date.now(),
      clubId: get().currentClub!.id,
      type: data.type,
      amount: data.amount,
      currency: 'EUR',
      description: data.description,
      status: 'pending',
      dueDate: new Date(data.dueDate),
      createdAt: new Date(),
    };
    set({ financials: [...get().financials, newTransaction] });
  },

  clearError: () => set({ error: null }),
}));
