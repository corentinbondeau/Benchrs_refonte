/**
 * Phase 3 - React Native Mobile App
 * Full screen implementation with Realm offline sync
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Realm } from 'realm';
import { Provider } from 'zustand';

// Import Realm schema
import { User, Team, Event, TeamMember, Availability } from './db/realm';

// Import stores
import { useAuthStore } from '@benchrs/core';

// Import screens (to be created)
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import DashboardScreen from './screens/DashboardScreen';
import CalendarScreen from './screens/CalendarScreen';
import RosterScreen from './screens/RosterScreen';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ════════════════════════════════════════════════════════════
// REALM INITIALIZATION
// ════════════════════════════════════════════════════════════

class RealmManager {
  private static realm: Realm | null = null;

  static async initialize(): Promise<Realm> {
    if (this.realm) {
      return this.realm;
    }

    try {
      this.realm = await Realm.open({
        schema: [User, Team, Event, TeamMember, Availability],
        schemaVersion: 1,
      });

      console.log('✅ Realm initialized successfully');
      return this.realm;
    } catch (error) {
      console.error('❌ Failed to initialize Realm:', error);
      throw error;
    }
  }

  static getInstance(): Realm {
    if (!this.realm) {
      throw new Error('Realm not initialized');
    }
    return this.realm;
  }

  static close(): void {
    if (this.realm) {
      this.realm.close();
      this.realm = null;
    }
  }
}

// ════════════════════════════════════════════════════════════
// SYNC ENGINE
// ════════════════════════════════════════════════════════════

class SyncEngine {
  private realmInstance: Realm;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor(realm: Realm) {
    this.realmInstance = realm;
  }

  /**
   * Sync data from API to local Realm
   */
  async syncFromAPI(apiClient: any): Promise<void> {
    try {
      // Fetch user's teams
      const teamsRes = await apiClient.get('/api/teams');
      const teams = teamsRes.data;

      // Write to Realm
      this.realmInstance.write(() => {
        teams.forEach((team: any) => {
          this.realmInstance.create('Team', {
            id: team.id,
            name: team.name,
            colorPrimary: team.color_primary,
            colorSecondary: team.color_secondary,
          }, true); // Update existing
        });
      });

      // Fetch events
      const eventsRes = await apiClient.get('/api/events');
      const events = eventsRes.data;

      this.realmInstance.write(() => {
        events.forEach((event: any) => {
          this.realmInstance.create('Event', {
            id: event.id,
            teamId: event.team_id,
            type: event.type,
            title: event.title,
            eventDate: new Date(event.event_date),
            location: event.location,
            opponent: event.opponent,
            status: event.status,
          }, true);
        });
      });

      console.log('✅ Sync from API completed');
    } catch (error) {
      console.error('❌ Sync error:', error);
    }
  }

  /**
   * Sync local changes to API
   */
  async syncToAPI(apiClient: any): Promise<void> {
    try {
      const realm = this.realmInstance;

      // Get all events marked as dirty
      const dirtyEvents = realm.objects('Event').filtered('isDirty == true');

      for (const event of dirtyEvents) {
        try {
          if (event.id) {
            // Update existing
            await apiClient.put(`/api/events/${event.id}`, {
              title: event.title,
              eventDate: event.eventDate,
              location: event.location,
              status: event.status,
            });
          } else {
            // Create new
            const res = await apiClient.post('/api/events', {
              teamId: event.teamId,
              type: event.type,
              title: event.title,
              eventDate: event.eventDate,
              location: event.location,
              opponent: event.opponent,
            });

            // Update with server ID
            realm.write(() => {
              event.id = res.data.id;
              event.isDirty = false;
            });
          }
        } catch (error) {
          console.error('Failed to sync event:', error);
        }
      }

      console.log('✅ Sync to API completed');
    } catch (error) {
      console.error('❌ Sync error:', error);
    }
  }

  /**
   * Start periodic sync (every 5 minutes)
   */
  startPeriodicSync(apiClient: any): void {
    this.syncInterval = setInterval(async () => {
      await this.syncFromAPI(apiClient);
      await this.syncToAPI(apiClient);
    }, 5 * 60 * 1000);

    console.log('🔄 Periodic sync started (every 5 minutes)');
  }

  /**
   * Stop periodic sync
   */
  stopPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log('⏹️ Periodic sync stopped');
    }
  }

  /**
   * Force immediate sync
   */
  async forceSyncNow(apiClient: any): Promise<void> {
    console.log('🔄 Forcing immediate sync...');
    await this.syncFromAPI(apiClient);
    await this.syncToAPI(apiClient);
    console.log('✅ Sync completed');
  }
}

// ════════════════════════════════════════════════════════════
// AUTH STACK (Login/Register)
// ════════════════════════════════════════════════════════════

function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// ════════════════════════════════════════════════════════════
// APP STACK (Main Navigation)
// ════════════════════════════════════════════════════════════

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#FF0000',
        tabBarInactiveTintColor: '#999',
        headerTitleAlign: 'center',
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            // Icon component here
            null
          ),
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          tabBarLabel: 'Calendar',
        }}
      />
      <Tab.Screen
        name="Roster"
        component={RosterScreen}
        options={{
          tabBarLabel: 'Roster',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
}

// ════════════════════════════════════════════════════════════
// MAIN APP COMPONENT
// ════════════════════════════════════════════════════════════

export default function App() {
  const [realmReady, setRealmReady] = useState(false);
  const [realm, setRealm] = useState<Realm | null>(null);
  const [syncEngine, setSyncEngine] = useState<SyncEngine | null>(null);

  const isAuthenticated = useAuthStore((state) => state.token !== null);

  useEffect(() => {
    // Initialize Realm on app start
    const initializeRealm = async () => {
      try {
        const realmInstance = await RealmManager.initialize();
        setRealm(realmInstance);

        // Initialize sync engine
        const engine = new SyncEngine(realmInstance);
        setSyncEngine(engine);

        setRealmReady(true);

        // Start periodic sync if authenticated
        if (isAuthenticated) {
          // engine.startPeriodicSync(apiClient); // Pass actual API client
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeRealm();

    return () => {
      // Cleanup on unmount
      syncEngine?.stopPeriodicSync();
      RealmManager.close();
    };
  }, [isAuthenticated]);

  if (!realmReady) {
    return (
      // Loading screen
      null
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

export { RealmManager, SyncEngine };
