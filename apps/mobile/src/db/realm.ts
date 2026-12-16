/**
 * Realm schema configuration for React Native
 */
import Realm from 'realm';

export const UserSchema = {
  name: 'User',
  primaryKey: 'uid',
  properties: {
    uid: 'string',
    email: 'string',
    name: 'string',
    accountType: 'string', // 'club' | 'team'
    role: 'string',
    createdAt: 'date',
    updatedAt: 'date',
  },
};

export const TeamSchema = {
  name: 'Team',
  primaryKey: 'id',
  properties: {
    id: 'string',
    clubId: 'string?',
    name: 'string',
    colorPrimary: 'string?',
    colorSecondary: 'string?',
    createdAt: 'date',
    updatedAt: 'date',
  },
};

export const EventSchema = {
  name: 'Event',
  primaryKey: 'id',
  properties: {
    id: 'string',
    teamId: 'string',
    type: 'string', // 'match' | 'training'
    title: 'string',
    eventDate: 'date',
    location: 'string?',
    opponent: 'string?',
    status: 'string', // 'upcoming' | 'completed' | 'cancelled'
    createdAt: 'date',
    updatedAt: 'date',
  },
};

export const TeamMemberSchema = {
  name: 'TeamMember',
  primaryKey: 'id',
  properties: {
    id: 'string',
    teamId: 'string',
    userId: 'string',
    role: 'string',
    shirtNumber: 'int?',
    position: 'string?',
    joinedAt: 'date',
  },
};

export const AvailabilitySchema = {
  name: 'Availability',
  primaryKey: 'id',
  properties: {
    id: 'string',
    eventId: 'string',
    userId: 'string',
    availability: 'string', // 'dispo' | 'pas_dispo' | 'incertain'
    absenceReason: 'string?',
    respondedAt: 'date',
  },
};

export const realmSchemas = [
  UserSchema,
  TeamSchema,
  EventSchema,
  TeamMemberSchema,
  AvailabilitySchema,
];

let realmInstance: Realm | null = null;

export async function initializeRealm() {
  if (!realmInstance) {
    realmInstance = await Realm.open({
      schema: realmSchemas,
      schemaVersion: 1,
    });
  }
  return realmInstance;
}

export function getRealm(): Realm {
  if (!realmInstance) {
    throw new Error('Realm not initialized. Call initializeRealm first.');
  }
  return realmInstance;
}

export async function closeRealm() {
  if (realmInstance) {
    realmInstance.close();
    realmInstance = null;
  }
}
