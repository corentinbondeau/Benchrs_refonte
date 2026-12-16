import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useAuthStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function SettingsScreen({ navigation }) {
  const { user, logout } = useAuthStore();
  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: true,
    privateProfile: false,
    darkMode: false,
    offline: true,
  });

  const handleToggle = (key: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Logout',
        onPress: async () => {
          await logout();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Auth' }],
          });
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.profileCard}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>
        <Button
          title="Edit Profile"
          onPress={() => navigation.navigate('Profile')}
          style={styles.editButton}
        />
      </Card>

      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <SettingRow
          label="Push Notifications"
          value={settings.pushNotifications}
          onToggle={() => handleToggle('pushNotifications')}
        />
        <SettingRow
          label="Email Notifications"
          value={settings.emailNotifications}
          onToggle={() => handleToggle('emailNotifications')}
        />
      </Card>

      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        <SettingRow
          label="Private Profile"
          value={settings.privateProfile}
          onToggle={() => handleToggle('privateProfile')}
          description="Hide your profile from other users"
        />
      </Card>

      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>Display</Text>
        <SettingRow
          label="Dark Mode"
          value={settings.darkMode}
          onToggle={() => handleToggle('darkMode')}
        />
        <SettingRow
          label="Offline Mode"
          value={settings.offline}
          onToggle={() => handleToggle('offline')}
          description="Sync data when back online"
        />
      </Card>

      <Card style={styles.settingsCard}>
        <Text style={styles.sectionTitle}>About</Text>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>App Version</Text>
          <Text style={styles.settingValue}>1.0.0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.settingItem}>
          <Text style={styles.settingLabel}>Build Number</Text>
          <Text style={styles.settingValue}>101</Text>
        </TouchableOpacity>
      </Card>

      <Card style={styles.dangerCard}>
        <Text style={styles.sectionTitle}>Danger Zone</Text>
        <Button
          title="Logout"
          onPress={handleLogout}
          style={styles.logoutButton}
        />
        <Button
          title="Delete Account"
          onPress={() => {
            Alert.alert(
              'Delete Account',
              'This action cannot be undone. All your data will be deleted.',
              [
                { text: 'Cancel' },
                {
                  text: 'Delete',
                  onPress: () => {
                    console.log('Account deleted');
                  },
                  style: 'destructive',
                },
              ]
            );
          }}
          style={styles.deleteButton}
        />
      </Card>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const SettingRow = ({ label, value, onToggle, description }) => (
  <View>
    <View style={styles.settingItem}>
      <View style={styles.settingLabelContainer}>
        <Text style={styles.settingLabel}>{label}</Text>
        {description && (
          <Text style={styles.settingDescription}>{description}</Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#ddd', true: '#81c784' }}
        thumbColor={value ? '#4caf50' : '#f1f1f1'}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  profileCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  settingsCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  dangerCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#f44336',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  profileInfo: {
    marginBottom: 16,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  editButton: {
    paddingVertical: 10,
    borderRadius: 6,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingLabelContainer: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 12,
    color: '#666',
  },
  logoutButton: {
    marginBottom: 8,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#ff9800',
  },
  deleteButton: {
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#f44336',
  },
  bottomSpacer: {
    height: 32,
  },
});
