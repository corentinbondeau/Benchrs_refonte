/**
 * Input component
 */
import React from 'react';
import { TextInput, TextInputProps, View, Text } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, ...props }: InputProps) {
  return (
    <View style={{ marginBottom: 16 }}>
      {label && <Text style={{ fontSize: 14, fontWeight: '600', marginBottom: 8 }}>{label}</Text>}
      <TextInput
        {...props}
        style={[
          {
            borderWidth: 1,
            borderColor: error ? '#FF3B30' : '#ccc',
            padding: 12,
            borderRadius: 8,
            fontSize: 14,
          },
          props.style,
        ]}
      />
      {error && <Text style={{ color: '#FF3B30', fontSize: 12, marginTop: 4 }}>{error}</Text>}
    </View>
  );
}
