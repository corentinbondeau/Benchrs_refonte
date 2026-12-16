/**
 * ClubDashboardScreen - Club mode dashboard
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useClubStore } from '@benchrs/core';

export function ClubDashboardScreen({ navigation }: any) {
  const { currentClub, teams, loadClub } = useClubStore();

  useEffect(() => {
    if (currentClub?.id) {
      loadClub(currentClub.id);
    }
  }, []);

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 16 }}>
        📊 {currentClub?.name || 'Club'}
      </Text>

      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 24 }}>
        <View style={{ flex: 1, padding: 16, backgroundColor: '#E8F4FF', borderRadius: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{teams.length}</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Teams</Text>
        </View>
        <View style={{ flex: 1, padding: 16, backgroundColor: '#FFF4E8', borderRadius: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>--</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Players</Text>
        </View>
        <View style={{ flex: 1, padding: 16, backgroundColor: '#E8F8F4', borderRadius: 8 }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold' }}>--</Text>
          <Text style={{ fontSize: 12, color: '#666' }}>Events</Text>
        </View>
      </View>

      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>Teams</Text>
      {teams.map((team) => (
        <TouchableOpacity
          key={team.id}
          onPress={() => navigation?.navigate('TeamDetail', { teamId: team.id })}
          style={{
            padding: 12,
            borderWidth: 1,
            borderColor: '#ddd',
            borderRadius: 8,
            marginBottom: 8,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontWeight: '600' }}>{team.name}</Text>
          <Text style={{ color: '#666' }}>→</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        onPress={() => navigation?.navigate('CreateTeam')}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
          marginTop: 16,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          + New Team
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
