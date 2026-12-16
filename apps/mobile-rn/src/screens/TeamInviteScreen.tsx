import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTeamStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function TeamInviteScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { teamId } = route.params || {};
  const { sendTeamInvite } = useTeamStore();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState(new Set());

  useEffect(() => {
    // In a real app, search for users from backend
    const mockUsers = [
      { id: '1', name: 'John Smith', email: 'john@example.com' },
      { id: '2', name: 'Jane Doe', email: 'jane@example.com' },
      { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
      { id: '4', name: 'Alice Williams', email: 'alice@example.com' },
    ];

    const filtered = mockUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    setUsers(filtered);
  }, [searchQuery]);

  const handleSelectUser = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSendInvites = async () => {
    if (selectedUsers.size === 0) {
      Alert.alert('Error', 'Please select at least one user');
      return;
    }

    try {
      setLoading(true);
      const userIds = Array.from(selectedUsers);
      await sendTeamInvite(teamId, userIds);
      Alert.alert(
        'Success',
        `Invites sent to ${selectedUsers.size} user(s)`
      );
      navigation.goBack();
    } catch (error) {
      console.error('Error sending invites:', error);
      Alert.alert('Error', 'Could not send invites');
    } finally {
      setLoading(false);
    }
  };

  const renderUserCard = ({ item }) => {
    const isSelected = selectedUsers.has(item.id);

    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() => handleSelectUser(item.id)}
        activeOpacity={0.7}
      >
        <Card
          style={[
            styles.card,
            isSelected && styles.cardSelected,
          ]}
        >
          <View style={styles.cardContent}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <View
              style={[
                styles.checkbox,
                isSelected && styles.checkboxActive,
              ]}
            >
              {isSelected && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No users found</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Card style={styles.headerCard}>
        <Text style={styles.headerTitle}>Invite Team Members</Text>
        <Text style={styles.selectedCount}>
          {selectedUsers.size} selected
        </Text>
      </Card>

      <TextInput
        style={styles.searchInput}
        placeholder="Search users by name or email..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="#999"
      />

      <FlatList
        data={users}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
      />

      <View style={styles.footer}>
        <Button
          title={`Send Invites (${selectedUsers.size})`}
          onPress={handleSendInvites}
          disabled={loading || selectedUsers.size === 0}
          style={styles.sendButton}
        />
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  selectedCount: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  searchInput: {
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  userCard: {
    marginVertical: 6,
  },
  card: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
  },
  cardSelected: {
    backgroundColor: '#e3f2fd',
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sendButton: {
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButton: {
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
});
