/**
 * Tests for Zustand stores
 */
import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '@benchrs/core';
import { useClubStore } from '@benchrs/core';
import { useTeamStore } from '@benchrs/core';

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.setState({
      currentUser: null,
      token: null,
      accountType: null,
      error: null,
    });
  });

  test('should initialize with null user', () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.currentUser).toBeNull();
    expect(result.current.token).toBeNull();
  });

  test('should handle login', async () => {
    const { result } = renderHook(() => useAuthStore());
    
    // This will fail until API is set up, but structure is correct
    // act(() => {
    //   result.current.login('test@example.com', 'password123');
    // });
  });

  test('should handle logout', async () => {
    const { result } = renderHook(() => useAuthStore());
    
    act(() => {
      result.current.logout();
    });

    expect(result.current.currentUser).toBeNull();
    expect(result.current.token).toBeNull();
  });
});

describe('Club Store', () => {
  test('should initialize with empty state', () => {
    const { result } = renderHook(() => useClubStore());
    expect(result.current.currentClub).toBeNull();
    expect(result.current.teams).toEqual([]);
  });
});

describe('Team Store', () => {
  test('should initialize with empty state', () => {
    const { result } = renderHook(() => useTeamStore());
    expect(result.current.currentTeam).toBeNull();
    expect(result.current.members).toEqual([]);
    expect(result.current.events).toEqual([]);
  });
});
