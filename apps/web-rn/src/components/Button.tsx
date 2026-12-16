/**
 * Button component
 */
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ label, onPress, variant = 'primary', disabled = false, style }: ButtonProps) {
  const styles = {
    primary: {
      backgroundColor: '#007AFF',
      color: 'white',
    },
    secondary: {
      backgroundColor: '#f0f0f0',
      color: '#000',
    },
    danger: {
      backgroundColor: '#FF3B30',
      color: 'white',
    },
  };

  const selectedStyle = styles[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          padding: 12,
          borderRadius: 8,
          backgroundColor: selectedStyle.backgroundColor,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: selectedStyle.color, textAlign: 'center', fontWeight: '600' }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
