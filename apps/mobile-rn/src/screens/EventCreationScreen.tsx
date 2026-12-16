import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEventStore } from '@benchrs/core';
import Text from '../components/Text';
import Card from '../components/Card';
import Button from '../components/Button';

export default function EventCreationScreen({ route }) {
  const navigation = useNavigation();
  const { teamId } = route.params || {};
  const { createEvent } = useEventStore();
  const [loading, setLoading] = useState(false);
  const [event, setEvent] = useState({
    name: '',
    description: '',
    date: new Date().toISOString(),
    location: '',
    type: 'match', // match, training, friendly
  });

  const handleInputChange = (field: string, value: any) => {
    setEvent((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = () => {
    // In a real app, use a date picker
    console.log('Open date picker');
  };

  const handleCreate = async () => {
    if (!event.name.trim()) {
      Alert.alert('Error', 'Please enter event name');
      return;
    }

    if (!event.location.trim()) {
      Alert.alert('Error', 'Please enter location');
      return;
    }

    try {
      setLoading(true);
      await createEvent({
        ...event,
        teamId,
      });
      Alert.alert('Success', 'Event created successfully');
      navigation.goBack();
    } catch (error) {
      console.error('Error creating event:', error);
      Alert.alert('Error', 'Could not create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.formCard}>
        <Text style={styles.formTitle}>Create Event</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Event Name *</Text>
          <TextInput
            style={styles.input}
            value={event.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="e.g., Home Game vs Manchester"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Event Type</Text>
          <View style={styles.typeButtons}>
            {['match', 'training', 'friendly'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  event.type === type && styles.typeButtonActive,
                ]}
                onPress={() => handleInputChange('type', type)}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    event.type === type && styles.typeButtonTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Date & Time</Text>
          <TouchableOpacity style={styles.input} onPress={handleDateChange}>
            <Text style={styles.dateText}>
              {new Date(event.date).toLocaleString()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            value={event.location}
            onChangeText={(value) => handleInputChange('location', value)}
            placeholder="e.g., Old Trafford Stadium"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textAreaInput]}
            value={event.description}
            onChangeText={(value) => handleInputChange('description', value)}
            placeholder="Add event details..."
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.buttonGroup}>
          <Button
            title="Create Event"
            onPress={handleCreate}
            disabled={loading}
            style={styles.createButton}
          />
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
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
  formCard: {
    padding: 20,
    borderRadius: 10,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textAreaInput: {
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  dateText: {
    fontSize: 14,
    color: '#000',
    paddingVertical: 2,
  },
  typeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#e3f2fd',
  },
  typeButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  typeButtonTextActive: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  buttonGroup: {
    marginTop: 24,
    gap: 8,
  },
  createButton: {
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButton: {
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  bottomSpacer: {
    height: 32,
  },
});
