/**
 * MembersScreen - Club/Team members management
 */
import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useClubStore } from '@benchrs/core';

export function MembersScreen({ navigation }: any) {
  const { currentClub, members, loadMembers } = useClubStore();

  useEffect(() => {
    if (currentClub?.id) {
      loadMembers(currentClub.id);
    }
  }, [currentClub?.id]);

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>👥 Members</Text>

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
              <Text style={{ fontWeight: '600' }}>{member.userId}</Text>
              <Text style={{ fontSize: 12, color: '#666' }}>{member.role}</Text>
            </View>
            <TouchableOpacity
              onPress={() => {/* TODO: Remove member */}}
              style={{ padding: 8 }}
            >
              <Text style={{ color: '#FF3B30' }}>Remove</Text>
            </TouchableOpacity>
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
          + Add Member
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
