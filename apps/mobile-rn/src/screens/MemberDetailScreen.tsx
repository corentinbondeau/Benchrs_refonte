import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTeamStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function MemberDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { memberId } = route.params || {};
  const { getMemberDetails, removeMember } = useTeamStore();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadMemberDetails();
  }, [memberId]);

  const loadMemberDetails = async () => {
    try {
      setLoading(true);
      if (memberId) {
        const memberData = await getMemberDetails(memberId);
        setMember(memberData);
      }
    } catch (error) {
      console.error('Error loading member:', error);
      Alert.alert('Error', 'Could not load member details');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = () => {
    Alert.alert(
      'Remove Member',
      `Are you sure you want to remove ${member?.name} from the team?`,
      [
        { text: 'Cancel' },
        {
          text: 'Remove',
          onPress: async () => {
            try {
              setDeleting(true);
              await removeMember(memberId);
              Alert.alert('Success', 'Member removed from team');
              navigation.goBack();
            } catch (error) {
              console.error('Error removing member:', error);
              Alert.alert('Error', 'Could not remove member');
            } finally {
              setDeleting(false);
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!member) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Member not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>
              {member.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberPosition}>{member.position || 'Player'}</Text>
            {member.number && (
              <Text style={styles.memberNumber}>#{member.number}</Text>
            )}
          </View>
        </View>

        {member.joinedDate && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Joined</Text>
            <Text style={styles.infoValue}>
              {new Date(member.joinedDate).toLocaleDateString()}
            </Text>
          </View>
        )}
      </Card>

      <Card style={styles.statsCard}>
        <Text style={styles.cardTitle}>Performance</Text>
        <StatRow
          label="Appearances"
          value={member.stats?.appearances || 0}
        />
        <StatRow label="Goals" value={member.stats?.goals || 0} />
        <StatRow label="Assists" value={member.stats?.assists || 0} />
        {member.stats?.avgRating && (
          <StatRow
            label="Avg Rating"
            value={(member.stats.avgRating).toFixed(1)}
          />
        )}
      </Card>

      {member.email && (
        <Card style={styles.contactCard}>
          <Text style={styles.cardTitle}>Contact</Text>
          <TouchableOpacity style={styles.contactItem}>
            <Text style={styles.contactLabel}>Email</Text>
            <Text style={styles.contactValue}>{member.email}</Text>
          </TouchableOpacity>
          {member.phone && (
            <TouchableOpacity style={styles.contactItem}>
              <Text style={styles.contactLabel}>Phone</Text>
              <Text style={styles.contactValue}>{member.phone}</Text>
            </TouchableOpacity>
          )}
        </Card>
      )}

      {member.roles && member.roles.length > 0 && (
        <Card style={styles.rolesCard}>
          <Text style={styles.cardTitle}>Roles & Permissions</Text>
          <View style={styles.rolesList}>
            {member.roles.map((role, index) => (
              <View key={index} style={styles.roleTag}>
                <Text style={styles.roleText}>{role}</Text>
              </View>
            ))}
          </View>
        </Card>
      )}

      {member.bio && (
        <Card style={styles.bioCard}>
          <Text style={styles.cardTitle}>About</Text>
          <Text style={styles.bioText}>{member.bio}</Text>
        </Card>
      )}

      <Card style={styles.actionCard}>
        <Button
          title="View Profile"
          onPress={() => navigation.navigate('Profile', { userId: memberId })}
          style={styles.actionButton}
        />
        <Button
          title="Message"
          onPress={() => console.log('Open messaging')}
          style={styles.actionButton}
        />
      </Card>

      <Card style={styles.dangerCard}>
        <Button
          title="Remove from Team"
          onPress={handleRemoveMember}
          disabled={deleting}
          style={styles.removeButton}
        />
      </Card>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const StatRow = ({ label, value }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#999',
    marginBottom: 16,
  },
  profileCard: {
    marginBottom: 16,
    padding: 20,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  memberPosition: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  memberNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000',
  },
  statsCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  contactCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  rolesCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  bioCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  actionCard: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  dangerCard: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#f44336',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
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
    color: '#000',
  },
  contactItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  contactLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  rolesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  roleTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1976d2',
  },
  bioText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  actionButton: {
    paddingVertical: 10,
    borderRadius: 6,
  },
  removeButton: {
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#f44336',
  },
  bottomSpacer: {
    height: 32,
  },
});
