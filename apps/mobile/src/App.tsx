/**
 * React Native / Expo app entry point with initialization
 */
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '@benchrs/core';
import { initializeRealm } from './db/realm';

// Screens (same as web, adapted for RN)
import {
  LoginScreen,
  RegisterScreen,
  ClubDashboardScreen,
  TeamDashboardScreen,
  CalendarScreen,
  RosterScreen,
  EventDetailScreen,
  CreateEventScreen,
  MembersScreen,
  TeamsListScreen,
  SettingsScreen,
} from './screens';

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function AppStack() {
  const { accountType } = useAuthStore();

  return (
    <Stack.Navigator>
      {accountType === 'club' ? (
        <>
          <Stack.Screen
            name="ClubDashboard"
            component={ClubDashboardScreen}
            options={{ title: 'Club' }}
          />
          <Stack.Screen
            name="Teams"
            component={TeamsListScreen}
            options={{ title: 'Teams' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="TeamDashboard"
            component={TeamDashboardScreen}
            options={{ title: 'Team' }}
          />
          <Stack.Screen
            name="Calendar"
            component={CalendarScreen}
            options={{ title: 'Calendar' }}
          />
        </>
      )}

      <Stack.Screen
        name="Roster"
        component={RosterScreen}
        options={{ title: 'Roster' }}
      />
      <Stack.Screen
        name="Members"
        component={MembersScreen}
        options={{ title: 'Members' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />

      <Stack.Group screenOptions={{ presentation: 'modal' }}>
        <Stack.Screen
          name="CreateEvent"
          component={CreateEventScreen}
          options={{ title: 'New Event' }}
        />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{ title: 'Event' }}
        />
      </Stack.Group>
    </Stack.Navigator>
  );
}

export default function App() {
  const { currentUser, isLoading, initializeAuth } = useAuthStore();
  const [realmReady, setRealmReady] = React.useState(false);

  useEffect(() => {
    const setup = async () => {
      try {
        // Initialize Realm for offline storage
        await initializeRealm();
        setRealmReady(true);

        // Initialize authentication from storage
        await initializeAuth();
      } catch (error) {
        console.error('App initialization error:', error);
      }
    };

    setup();
  }, []);

  if (isLoading || !realmReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {currentUser ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
