/**
 * TeamDashboardScreen - Team mode dashboard
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTeamStore } from '@benchrs/core';

export function TeamDashboardScreen({ navigation }: any) {
  const { currentTeam, loadTeam, members, events } = useTeamStore();

  useEffect(() => {
    if (currentTeam?.id) {
      loadTeam(currentTeam.id);
    }
  }, []);

  const nextEvent = events.find(e => e.status === 'upcoming');

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 16 }}>
        ⚽ {currentTeam?.name || 'Team'}
      </Text>

      {nextEvent && (
        <View style={{ padding: 16, backgroundColor: '#FFF4E8', borderRadius: 8, marginBottom: 16 }}>
          <Text style={{ fontSize: 14, color: '#666', marginBottom: 4 }}>Next Match</Text>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{nextEvent.title}</Text>
          <Text style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
            {new Date(nextEvent.eventDate).toLocaleDateString()}
          </Text>
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 24 }}>
        <View style={{ flex: 1, padding: 16, backgroundColor: '#E8F4FF', borderRadius: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{members.length}</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Players</Text>
        </View>
        <View style={{ flex: 1, padding: 16, backgroundColor: '#E8F8F4', borderRadius: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{events.length}</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Events</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={() => navigation?.navigate('CreateEvent')}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          + New Event
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
