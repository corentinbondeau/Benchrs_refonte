/**
 * CalendarScreen - Team events calendar
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTeamStore } from '@benchrs/core';
import { useAuthStore } from '@benchrs/core';

export function CalendarScreen({ navigation }: any) {
  const { currentTeam, events, loadEvents } = useTeamStore();

  useEffect(() => {
    if (currentTeam?.id) {
      loadEvents(currentTeam.id);
    }
  }, [currentTeam?.id]);

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>📅 Calendar</Text>

      {events.length === 0 ? (
        <Text style={{ textAlign: 'center', color: '#999', marginVertical: 32 }}>
          No events yet
        </Text>
      ) : (
        events.map((event) => (
          <TouchableOpacity
            key={event.id}
            onPress={() => navigation?.navigate('EventDetail', { eventId: event.id })}
            style={{
              padding: 12,
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 8,
              marginBottom: 8,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontWeight: '600', marginBottom: 4 }}>
                  {event.type === 'match' ? '⚽' : '🏋️'} {event.title}
                </Text>
                <Text style={{ fontSize: 12, color: '#666' }}>
                  {new Date(event.eventDate).toLocaleDateString()}
                </Text>
              </View>
              <Text style={{ color: '#007AFF' }}>→</Text>
            </View>
          </TouchableOpacity>
        ))
      )}

      <TouchableOpacity
        onPress={() => navigation?.navigate('CreateEvent')}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
          marginTop: 16,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          + New Event
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
