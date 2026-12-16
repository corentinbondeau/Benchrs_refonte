/**
 * RegisterScreen - User registration
 */
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@benchrs/core';

export function RegisterScreen({ navigation }: any) {
  const { register, isLoading, error } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'club' | 'team'>('team');

  const handleRegister = async () => {
    try {
      await register(email, password, accountType, name);
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
      <Text style={{ fontSize: 32, fontWeight: 'bold', marginBottom: 32 }}>
        Create Account
      </Text>

      <View style={{ marginBottom: 16 }}>
        <Text style={{ marginBottom: 8, fontSize: 14 }}>Full Name</Text>
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            padding: 12,
            borderRadius: 8,
          }}
          placeholder="Your name"
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={{ marginBottom: 8, fontSize: 14 }}>Email</Text>
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            padding: 12,
            borderRadius: 8,
          }}
          placeholder="your@email.com"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={{ marginBottom: 8, fontSize: 14 }}>Password</Text>
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            padding: 12,
            borderRadius: 8,
          }}
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <View style={{ marginBottom: 16 }}>
        <Text style={{ marginBottom: 8, fontSize: 14 }}>Account Type</Text>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <TouchableOpacity
            onPress={() => setAccountType('club')}
            style={{
              flex: 1,
              padding: 12,
              borderWidth: 2,
              borderColor: accountType === 'club' ? '#007AFF' : '#ccc',
              borderRadius: 8,
              backgroundColor: accountType === 'club' ? '#E8F4FF' : 'white',
            }}
          >
            <Text style={{ textAlign: 'center', fontWeight: accountType === 'club' ? 'bold' : 'normal' }}>
              🏛️ Club
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setAccountType('team')}
            style={{
              flex: 1,
              padding: 12,
              borderWidth: 2,
              borderColor: accountType === 'team' ? '#007AFF' : '#ccc',
              borderRadius: 8,
              backgroundColor: accountType === 'team' ? '#E8F4FF' : 'white',
            }}
          >
            <Text style={{ textAlign: 'center', fontWeight: accountType === 'team' ? 'bold' : 'normal' }}>
              ⚽ Team
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {error && <Text style={{ color: 'red', marginBottom: 16 }}>{error}</Text>}

      <TouchableOpacity
        onPress={handleRegister}
        disabled={isLoading}
        style={{
          backgroundColor: '#007AFF',
          padding: 16,
          borderRadius: 8,
          marginBottom: 16,
          opacity: isLoading ? 0.6 : 1,
        }}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
            Create Account
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation?.goBack()}>
        <Text style={{ textAlign: 'center', color: '#007AFF' }}>
          Already have an account? Sign in
        </Text>
      </TouchableOpacity>
    </View>
  );
}
