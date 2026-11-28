import { describe, it, expect, beforeEach } from 'vitest';
import {
  setToken,
  getToken,
  removeToken,
  setUser,
  getUser,
  removeUser,
  isAuthenticated,
  clearAuth,
} from '../../utils/auth';

describe('auth storage utility', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should store, retrieve, and remove token in localStorage', () => {
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);

    setToken('sample_jwt_token_123');
    expect(getToken()).toBe('sample_jwt_token_123');
    expect(isAuthenticated()).toBe(true);

    removeToken();
    expect(getToken()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });

  it('should store, retrieve, and remove user object in localStorage', () => {
    const user = { userId: 1, username: 'testuser', role: 'STUDENT' };
    setUser(user);

    expect(getUser()).toEqual(user);

    removeUser();
    expect(getUser()).toBeNull();
  });

  it('should clear both token and user when clearAuth is called', () => {
    setToken('token_xyz');
    setUser({ username: 'admin' });

    clearAuth();

    expect(getToken()).toBeNull();
    expect(getUser()).toBeNull();
    expect(isAuthenticated()).toBe(false);
  });
});
