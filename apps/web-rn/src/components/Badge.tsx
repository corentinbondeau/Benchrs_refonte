/**
 * Badge component
 */
import React from 'react';
import { View, Text } from 'react-native';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger';
}

export function Badge({ label, variant = 'primary' }: BadgeProps) {
  const colors = {
    primary: { bg: '#E8F4FF', text: '#007AFF' },
    success: { bg: '#E8F8E8', text: '#34C759' },
    warning: { bg: '#FFF4E8', text: '#FF9500' },
    danger: { bg: '#FFE8E8', text: '#FF3B30' },
  };

  const style = colors[variant];

  return (
    <View
      style={{
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        backgroundColor: style.bg,
      }}
    >
      <Text style={{ color: style.text, fontSize: 12, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
}
