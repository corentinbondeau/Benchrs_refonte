/**
 * CreateEventScreen - Create/edit events
 */
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useTeamStore } from '@benchrs/core';

export function CreateEventScreen({ navigation }: any) {
  const { currentTeam, createEvent } = useTeamStore();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'match' | 'training'>('match');
  const [opponent, setOpponent] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState('');

  const handleCreate = async () => {
    if (!title || !eventDate) return;
    await createEvent({ type, title, opponent, location, eventDate });
    navigation?.goBack();
  };

  return (
    <ScrollView style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>New Event</Text>

      <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: '600' }}>Type</Text>
      <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
        {(['match', 'training'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setType(t)}
            style={{
              flex: 1,
              padding: 12,
              borderWidth: 2,
              borderColor: type === t ? '#007AFF' : '#ccc',
              borderRadius: 8,
              backgroundColor: type === t ? '#E8F4FF' : 'white',
            }}
          >
            <Text style={{ textAlign: 'center', fontWeight: type === t ? 'bold' : 'normal' }}>
              {t === 'match' ? '⚽' : '🏋️'} {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: '600' }}>Title</Text>
      <TextInput
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 16 }}
        placeholder="Event title"
        value={title}
        onChangeText={setTitle}
      />

      {type === 'match' && (
        <>
          <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: '600' }}>Opponent</Text>
          <TextInput
            style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 16 }}
            placeholder="Opponent name"
            value={opponent}
            onChangeText={setOpponent}
          />
        </>
      )}

      <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: '600' }}>Location</Text>
      <TextInput
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 16 }}
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />

      <Text style={{ fontSize: 14, marginBottom: 8, fontWeight: '600' }}>Date & Time</Text>
      <TextInput
        style={{ borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, marginBottom: 16 }}
        placeholder="YYYY-MM-DD HH:MM"
        value={eventDate}
        onChangeText={setEventDate}
      />

      <TouchableOpacity
        onPress={handleCreate}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
          marginBottom: 8,
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>Create Event</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation?.goBack()}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 16,
          borderRadius: 8,
        }}
      >
        <Text style={{ textAlign: 'center', fontWeight: '600' }}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
