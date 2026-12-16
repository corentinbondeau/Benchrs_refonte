/**
 * Tests for UI components
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { Button, Card, Badge, Input } from '../components';

describe('Button Component', () => {
  test('should render with label', () => {
    const { getByText } = render(<Button label="Click me" onPress={() => {}} />);
    expect(getByText('Click me')).toBeTruthy();
  });

  test('should be disabled when disabled prop is true', () => {
    const { getByTestId } = render(
      <Button label="Click me" onPress={() => {}} disabled={true} testID="btn" />
    );
    const btn = getByTestId('btn');
    expect(btn.props.disabled).toBe(true);
  });
});

describe('Card Component', () => {
  test('should render children', () => {
    const { getByText } = render(
      <Card>
        <text>Card content</text>
      </Card>
    );
    expect(getByText('Card content')).toBeTruthy();
  });
});

describe('Badge Component', () => {
  test('should render with label', () => {
    const { getByText } = render(<Badge label="Active" />);
    expect(getByText('Active')).toBeTruthy();
  });

  test('should render different variants', () => {
    const { getByText } = render(
      <>
        <Badge label="Primary" variant="primary" />
        <Badge label="Success" variant="success" />
        <Badge label="Danger" variant="danger" />
      </>
    );
    expect(getByText('Primary')).toBeTruthy();
    expect(getByText('Success')).toBeTruthy();
    expect(getByText('Danger')).toBeTruthy();
  });
});
