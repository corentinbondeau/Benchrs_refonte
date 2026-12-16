import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@benchrs/data';
import { useAuthStore } from '@benchrs/core';

export default function App() {
  const { isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <h1>🚀 Benchrs Web</h1>
        <p style={{ marginTop: 16 }}>Phase 1: Foundation</p>
        <p style={{ marginTop: 8, opacity: 0.5 }}>
          Navigation & screens coming in Phase 2
        </p>
      </div>
    </QueryClientProvider>
  );
}
