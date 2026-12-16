import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useAuthStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function ProfileScreen() {
  const { user, updateProfile } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    favoriteTeam: user?.favoriteTeam || '',
  });

  const handleInputChange = (field: string, value: string) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await updateProfile(profile);
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Could not update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Not logged in</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.profileHeader}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {user.name
              .split(' ')
              .map((n) => n[0])
              .join('')}
          </Text>
        </View>
        <Text style={styles.profileName}>{profile.name}</Text>
        <Text style={styles.profileEmail}>{profile.email}</Text>
      </Card>

      <Card style={styles.formCard}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        {editing ? (
          <>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={profile.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Your name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={[styles.input, styles.disabledInput]}
                value={profile.email}
                editable={false}
                placeholder="Email"
              />
              <Text style={styles.helperText}>Email cannot be changed</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Phone</Text>
              <TextInput
                style={styles.input}
                value={profile.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                placeholder="Your phone number"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Bio</Text>
              <TextInput
                style={[styles.input, styles.textAreaInput]}
                value={profile.bio}
                onChangeText={(value) => handleInputChange('bio', value)}
                placeholder="Tell us about yourself"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Favorite Team</Text>
              <TextInput
                style={styles.input}
                value={profile.favoriteTeam}
                onChangeText={(value) => handleInputChange('favoriteTeam', value)}
                placeholder="Your favorite team"
              />
            </View>

            <View style={styles.buttonGroup}>
              <Button
                title="Save Changes"
                onPress={handleSave}
                disabled={loading}
                style={styles.saveButton}
              />
              <Button
                title="Cancel"
                onPress={() => {
                  setEditing(false);
                  setProfile({
                    name: user.name || '',
                    email: user.email || '',
                    phone: user.phone || '',
                    bio: user.bio || '',
                    favoriteTeam: user.favoriteTeam || '',
                  });
                }}
                style={styles.cancelButton}
              />
            </View>
          </>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{profile.email}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{profile.phone || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Bio</Text>
              <Text style={styles.infoValue}>{profile.bio || 'Not provided'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Favorite Team</Text>
              <Text style={styles.infoValue}>
                {profile.favoriteTeam || 'Not provided'}
              </Text>
            </View>

            <Button
              title="Edit Profile"
              onPress={() => setEditing(true)}
              style={styles.editButton}
            />
          </>
        )}
      </Card>

      <Card style={styles.statsCard}>
        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Teams Joined</Text>
          <Text style={styles.statValue}>{user.teamsCount || 0}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Events Attended</Text>
          <Text style={styles.statValue}>{user.eventsAttended || 0}</Text>
        </View>
      </Card>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#999',
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 24,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  formCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  statsCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  disabledInput: {
    backgroundColor: '#efefef',
    color: '#999',
  },
  textAreaInput: {
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  buttonGroup: {
    marginTop: 16,
    gap: 8,
  },
  saveButton: {
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButton: {
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  editButton: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bottomSpacer: {
    height: 32,
  },
});
