/**
 * SettingsScreen - User settings and preferences
 */
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useAuthStore } from '@benchrs/core';

export function SettingsScreen({ navigation }: any) {
  const { logout, currentUser } = useAuthStore();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigation?.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 24 }}>⚙️ Settings</Text>

      <View style={{ marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
        <Text style={{ fontSize: 14, color: '#666', marginBottom: 8 }}>Account</Text>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>{currentUser?.name}</Text>
        <Text style={{ fontSize: 14, color: '#999', marginTop: 4 }}>{currentUser?.email}</Text>
      </View>

      <View style={{ marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 16 }}>Notifications</Text>
        <Switch value={notifications} onValueChange={setNotifications} />
      </View>

      <View style={{ marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 16 }}>Dark Mode</Text>
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        style={{
          backgroundColor: '#FF3B30',
          padding: 16,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          Sign Out
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
