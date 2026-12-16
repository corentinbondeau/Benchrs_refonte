import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@benchrs/data';
import { useAuthStore } from '@benchrs/core';

export default function App() {
  const { isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold' }}>
          🚀 Benchrs Mobile
        </Text>
        <Text style={{ marginTop: 16 }}>Phase 1: Foundation</Text>
        <Text style={{ marginTop: 8, opacity: 0.5 }}>
          Navigation & screens coming in Phase 2
        </Text>
      </View>
    </QueryClientProvider>
  );
}
