import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useEventStore } from '@benchrs/core';
import { RealmManager } from '../db/realm';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function AvailabilityScreen() {
  const route = useRoute();
  const { eventId, teamId } = route.params || {};
  const { getEvent } = useEventStore();
  const [members, setMembers] = useState([]);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState({});

  useEffect(() => {
    loadData();
  }, [eventId, teamId]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (eventId) {
        const eventData = await getEvent(eventId);
        setEvent(eventData);
      }
      const teamMembers = RealmManager.getTeamMembers(teamId);
      setMembers(teamMembers);
      
      const availabilityMap = {};
      teamMembers.forEach((member) => {
        availabilityMap[member.id] = false;
      });
      setAvailability(availabilityMap);
    } catch (error) {
      console.error('Error loading availability data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = (memberId: string) => {
    setAvailability((prev) => ({
      ...prev,
      [memberId]: !prev[memberId],
    }));
  };

  const handleSave = async () => {
    try {
      const attendingMembers = members.filter(
        (m) => availability[m.id]
      );
      // Save availability to backend
      console.log('Saving availability:', attendingMembers.map(m => m.id));
    } catch (error) {
      console.error('Error saving availability:', error);
    }
  };

  const renderMemberRow = ({ item }) => (
    <View style={styles.memberRow}>
      <Card style={styles.card}>
        <View style={styles.rowContent}>
          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>{item.name}</Text>
            <Text style={styles.memberRole}>{item.position || 'Player'}</Text>
          </View>
          <Switch
            value={availability[item.id] || false}
            onValueChange={() => handleToggleAvailability(item.id)}
            trackColor={{ false: '#ddd', true: '#81c784' }}
            thumbColor={availability[item.id] ? '#4caf50' : '#f1f1f1'}
          />
        </View>
      </Card>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const attendingCount = Object.values(availability).filter(Boolean).length;

  return (
    <View style={styles.container}>
      <Card style={styles.eventCard}>
        <Text style={styles.eventTitle}>{event?.name || 'Event Availability'}</Text>
        <Text style={styles.eventDate}>
          {event?.date && new Date(event.date).toLocaleDateString()}
        </Text>
        <View style={styles.attendanceStats}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{attendingCount}</Text>
            <Text style={styles.statLabel}>Attending</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{members.length - attendingCount}</Text>
            <Text style={styles.statLabel}>Not Attending</Text>
          </View>
        </View>
      </Card>

      <Text style={styles.sectionTitle}>Mark Availability</Text>
      <FlatList
        data={members}
        renderItem={renderMemberRow}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        scrollEnabled={false}
      />

      <View style={styles.buttonContainer}>
        <Button
          title={`Save (${attendingCount}/${members.length} Attending)`}
          onPress={handleSave}
          style={styles.saveButton}
        />
      </View>
    </View>
  );
}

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
  eventCard: {
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  attendanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  listContent: {
    paddingVertical: 8,
  },
  memberRow: {
    marginVertical: 6,
  },
  card: {
    padding: 12,
    borderRadius: 8,
  },
  rowContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  memberRole: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  buttonContainer: {
    marginTop: 16,
    paddingBottom: 16,
  },
  saveButton: {
    paddingVertical: 12,
    borderRadius: 8,
  },
});
