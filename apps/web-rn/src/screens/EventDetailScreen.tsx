/**
 * EventDetailScreen - Event details and stats
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useEventStore } from '@benchrs/core';

export function EventDetailScreen({ route, navigation }: any) {
  const { eventId } = route.params;
  const { currentEvent, loadEventDetail, setAvailability } = useEventStore();

  useEffect(() => {
    loadEventDetail(eventId);
  }, [eventId]);

  if (!currentEvent) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        {currentEvent.type === 'match' ? '⚽' : '🏋️'} {currentEvent.title}
      </Text>

      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>Date</Text>
        <Text style={{ fontSize: 16, fontWeight: '600' }}>
          {new Date(currentEvent.eventDate).toLocaleString()}
        </Text>
      </View>

      {currentEvent.opponent && (
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>Opponent</Text>
          <Text style={{ fontSize: 16, fontWeight: '600' }}>{currentEvent.opponent}</Text>
        </View>
      )}

      {currentEvent.location && (
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>Location</Text>
          <Text style={{ fontSize: 16, fontWeight: '600' }}>{currentEvent.location}</Text>
        </View>
      )}

      <TouchableOpacity
        onPress={() => setAvailability(eventId, 'dispo')}
        style={{
          backgroundColor: '#34C759',
          padding: 16,
          borderRadius: 8,
          marginBottom: 8,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          ✓ I'm Available
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setAvailability(eventId, 'pas_dispo')}
        style={{
          backgroundColor: '#FF3B30',
          padding: 16,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          ✗ I'm Not Available
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
