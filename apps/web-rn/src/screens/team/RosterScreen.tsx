/**
 * RosterScreen - Team roster management
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTeamStore } from '@benchrs/core';

export function RosterScreen({ navigation }: any) {
  const { currentTeam, members, loadMembers } = useTeamStore();

  useEffect(() => {
    if (currentTeam?.id) {
      loadMembers(currentTeam.id);
    }
  }, [currentTeam?.id]);

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>⚽ Roster</Text>

      {members.length === 0 ? (
        <Text style={{ textAlign: 'center', color: '#999', marginVertical: 32 }}>
          No members yet
        </Text>
      ) : (
        members.map((member) => (
          <View
            key={member.id}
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
            <View>
              <Text style={{ fontWeight: '600' }}>#{member.shirtNumber || '-'} {member.userId}</Text>
              <Text style={{ fontSize: 12, color: '#666' }}>{member.position || 'No position'}</Text>
            </View>
            <Text style={{ fontSize: 12, color: '#999' }}>{member.role}</Text>
          </View>
        ))
      )}

      <TouchableOpacity
        onPress={() => navigation?.navigate('AddMember')}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
          marginTop: 16,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          + Add Player
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
