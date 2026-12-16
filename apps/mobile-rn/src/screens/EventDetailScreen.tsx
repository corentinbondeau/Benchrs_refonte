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
import { useEventStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function EventDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { eventId } = route.params || {};
  const { getEvent, updateEvent } = useEventStore();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      if (eventId) {
        const eventData = await getEvent(eventId);
        setEvent(eventData);
      }
    } catch (error) {
      console.error('Error loading event:', error);
      Alert.alert('Error', 'Could not load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (status: 'attending' | 'maybe' | 'declined') => {
    try {
      setResponding(true);
      await updateEvent(eventId, {
        availability: {
          ...event?.availability,
          currentUserStatus: status,
        },
      });
      setEvent({
        ...event,
        availability: {
          ...event?.availability,
          currentUserStatus: status,
        },
      });
      Alert.alert('Success', `You marked yourself as ${status}`);
    } catch (error) {
      console.error('Error updating availability:', error);
      Alert.alert('Error', 'Could not update your response');
    } finally {
      setResponding(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Event not found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const attendingCount = event.availability?.attending?.length || 0;
  const declinedCount = event.availability?.declined?.length || 0;
  const maybeCount = event.availability?.maybe?.length || 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.eventHeader}>
        <Text style={styles.eventTitle}>{event.name}</Text>
        <Text style={styles.eventDate}>
          {new Date(event.date).toLocaleDateString()} at{' '}
          {new Date(event.date).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
        <Text style={styles.eventLocation}>{event.location}</Text>
      </Card>

      <Card style={styles.descriptionCard}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{event.description}</Text>
      </Card>

      <Card style={styles.statsCard}>
        <Text style={styles.sectionTitle}>Attendance</Text>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Attending</Text>
          <Text style={[styles.statValue, styles.statAttending]}>
            {attendingCount}
          </Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Maybe</Text>
          <Text style={[styles.statValue, styles.statMaybe]}>{maybeCount}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Declined</Text>
          <Text style={[styles.statValue, styles.statDeclined]}>
            {declinedCount}
          </Text>
        </View>
      </Card>

      <Card style={styles.responseCard}>
        <Text style={styles.sectionTitle}>Your Response</Text>
        <View style={styles.buttonRow}>
          <Button
            title="Attending"
            onPress={() => handleRespond('attending')}
            disabled={responding}
            style={[
              styles.responseButton,
              event?.availability?.currentUserStatus === 'attending' &&
                styles.responseButtonActive,
            ]}
          />
          <Button
            title="Maybe"
            onPress={() => handleRespond('maybe')}
            disabled={responding}
            style={[
              styles.responseButton,
              event?.availability?.currentUserStatus === 'maybe' &&
                styles.responseButtonActive,
            ]}
          />
          <Button
            title="Declined"
            onPress={() => handleRespond('declined')}
            disabled={responding}
            style={[
              styles.responseButton,
              event?.availability?.currentUserStatus === 'declined' &&
                styles.responseButtonActive,
            ]}
          />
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
  eventHeader: {
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  eventDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  descriptionCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  statsCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  responseCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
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
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statAttending: {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
  },
  statMaybe: {
    backgroundColor: '#fff3e0',
    color: '#e65100',
  },
  statDeclined: {
    backgroundColor: '#ffebee',
    color: '#c62828',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  responseButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  responseButtonActive: {
    backgroundColor: '#007AFF',
  },
  bottomSpacer: {
    height: 32,
  },
});
