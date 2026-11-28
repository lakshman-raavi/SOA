import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React, { useContext } from 'react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

vi.mock('../../services/authService', () => ({
  authService: {
    login: vi.fn(),
  },
}));

const TestConsumer = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'LOGGED_IN' : 'LOGGED_OUT'}</span>
      <span data-testid="username">{user?.username || 'GUEST'}</span>
      <button onClick={() => login({ username: 'john', password: '123' })}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should initialize with guest/unauthenticated state when storage is empty', () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('LOGGED_OUT');
    expect(screen.getByTestId('username')).toHaveTextContent('GUEST');
  });

  it('should authenticate user and store data upon successful login', async () => {
    authService.login.mockResolvedValueOnce({
      token: 'jwt_mock',
      userId: 1,
      username: 'john',
      role: 'STUDENT',
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    expect(screen.getByTestId('auth-status')).toHaveTextContent('LOGGED_IN');
    expect(screen.getByTestId('username')).toHaveTextContent('john');
    expect(localStorage.getItem('auth_token')).toBe('jwt_mock');
  });

  it('should clear authentication state and storage upon logout', async () => {
    authService.login.mockResolvedValueOnce({
      token: 'jwt_mock',
      userId: 1,
      username: 'john',
      role: 'STUDENT',
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await act(async () => {
      screen.getByText('Login').click();
    });

    await act(async () => {
      screen.getByText('Logout').click();
    });

    expect(screen.getByTestId('auth-status')).toHaveTextContent('LOGGED_OUT');
    expect(screen.getByTestId('username')).toHaveTextContent('GUEST');
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
});
