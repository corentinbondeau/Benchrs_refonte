/**
 * Card component
 */
import React from 'react';
import { View, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Card({ children, style }: CardProps) {
  return (
    <View
      style={[
        {
          padding: 16,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: '#ddd',
          backgroundColor: 'white',
          marginBottom: 8,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
