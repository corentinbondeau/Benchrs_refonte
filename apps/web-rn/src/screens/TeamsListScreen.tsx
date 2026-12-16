/**
 * TeamsListScreen - Browse available teams (for joining)
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useClubStore } from '@benchrs/core';

export function TeamsListScreen({ navigation }: any) {
  const { teams, loadTeams, isLoading } = useClubStore();

  useEffect(() => {
    loadTeams();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>⚽ Teams</Text>

      {teams.length === 0 ? (
        <Text style={{ textAlign: 'center', color: '#999', marginVertical: 32 }}>
          No teams available
        </Text>
      ) : (
        teams.map((team) => (
          <TouchableOpacity
            key={team.id}
            onPress={() => navigation?.navigate('TeamDetail', { teamId: team.id })}
            style={{
              padding: 16,
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 8,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 4 }}>
              {team.name}
            </Text>
            <Text style={{ fontSize: 12, color: '#666' }}>
              Tap to join or view details
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}
