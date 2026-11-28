import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../../../pages/auth/Login';
import * as AuthContextModule from '../../../context/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('../../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Login component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render login form with username, password fields and submit button', () => {
    AuthContextModule.useAuth.mockReturnValue({ login: vi.fn() });

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(container.querySelector('input[name="username"]')).toBeInTheDocument();
    expect(container.querySelector('input[name="password"]')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Login/i })).toBeInTheDocument();
  });

  it('should redirect student to /student on successful login', async () => {
    const mockLogin = vi.fn().mockResolvedValue({ role: 'STUDENT' });
    AuthContextModule.useAuth.mockReturnValue({ login: mockLogin });

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(container.querySelector('input[name="username"]'), {
      target: { value: 'alice', name: 'username' },
    });
    fireEvent.change(container.querySelector('input[name="password"]'), {
      target: { value: 'Password@123', name: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ username: 'alice', password: 'Password@123' });
      expect(mockNavigate).toHaveBeenCalledWith('/student');
    });
  });

  it('should display error message on failed login', async () => {
    const mockLogin = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });
    AuthContextModule.useAuth.mockReturnValue({ login: mockLogin });

    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    fireEvent.change(container.querySelector('input[name="username"]'), {
      target: { value: 'wronguser', name: 'username' },
    });
    fireEvent.change(container.querySelector('input[name="password"]'), {
      target: { value: 'wrongpass', name: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Login/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });
});
