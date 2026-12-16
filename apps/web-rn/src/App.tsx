/**
 * App.tsx - Main app navigation and auth check
 */
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '@benchrs/core';

// Screens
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
const Tab = createBottomTabNavigator();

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

function TeamMode() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#ccc',
      }}
    >
      <Tab.Screen
        name="TeamDashboard"
        component={TeamDashboardScreen}
        options={{
          title: 'Team',
          tabBarLabel: 'Dashboard',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚽</Text>,
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{
          title: 'Calendar',
          tabBarLabel: 'Calendar',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📅</Text>,
        }}
      />
      <Tab.Screen
        name="Roster"
        component={RosterScreen}
        options={{
          title: 'Roster',
          tabBarLabel: 'Roster',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚽</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function ClubMode() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#ccc',
      }}
    >
      <Tab.Screen
        name="ClubDashboard"
        component={ClubDashboardScreen}
        options={{
          title: 'Club',
          tabBarLabel: 'Dashboard',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏛️</Text>,
        }}
      />
      <Tab.Screen
        name="Teams"
        component={TeamsListScreen}
        options={{
          title: 'Teams',
          tabBarLabel: 'Teams',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚽</Text>,
        }}
      />
      <Tab.Screen
        name="Members"
        component={MembersScreen}
        options={{
          title: 'Members',
          tabBarLabel: 'Members',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
          tabBarLabel: 'Settings',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

function AppStack() {
  const { currentUser, accountType } = useAuthStore();
  const isCluMode = accountType === 'club';

  return (
    <Stack.Navigator
      screenOptions={{
        headerBackTitleVisible: false,
      }}
    >
      {isCluMode ? (
        <>
          <Stack.Screen
            name="ClubApp"
            component={ClubMode}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TeamDetail"
            component={TeamDashboardScreen}
            options={{ title: 'Team Details' }}
          />
        </>
      ) : (
        <Stack.Screen
          name="TeamApp"
          component={TeamMode}
          options={{ headerShown: false }}
        />
      )}

      {/* Common modals */}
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

  useEffect(() => {
    initializeAuth();
  }, []);

  if (isLoading) {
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

function Text(props: any) {
  return <view {...props} />;
}
