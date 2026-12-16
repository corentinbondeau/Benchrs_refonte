/**
 * Shared types - Domain models
 */

export interface User {
  id: string;
  email: string;
  name: string;
  accountType: 'club' | 'team';
  role: 'admin' | 'coach' | 'player' | 'parent';
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Club {
  id: string;
  name: string;
  comiteUserId?: string;
  website?: string;
  email?: string;
  phone?: string;
  logoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Team {
  id: string;
  clubId?: string;
  name: string;
  coachUserId?: string;
  colorPrimary?: string;
  colorSecondary?: string;
  logoUrl?: string;
  accountType: 'club' | 'team';
  settings?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Event {
  id: string;
  teamId: string;
  clubId?: string;
  type: 'match' | 'training';
  title: string;
  description?: string;
  eventDate: Date;
  endDate?: Date;
  location?: string;
  opponent?: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  scoreUs?: number;
  scoreThem?: number;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: 'player' | 'coach' | 'assistant_coach' | 'parent';
  shirtNumber?: number;
  position?: string;
  joinedAt: Date;
}

export interface ClubMember {
  id: string;
  clubId: string;
  userId: string;
  role: 'coach' | 'player' | 'parent' | 'staff';
  affiliationNumber?: string;
  affiliatedAt: Date;
}
