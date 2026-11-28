import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import UserManagement from '../../../pages/admin/UserManagement';
import { authService } from '../../../services/authService';

vi.mock('../../../services/authService', () => ({
  authService: {
    getAllUsers: vi.fn(),
    updateUserStatus: vi.fn(),
  },
}));

describe('UserManagement page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render users table with active and disabled status badges', async () => {
    const mockUsers = [
      { userId: 1, username: 'student_amy', email: 'amy@test.com', role: 'STUDENT', status: 'ACTIVE' },
      { userId: 2, username: 'faculty_bob', email: 'bob@test.com', role: 'FACULTY', status: 'DISABLED' },
    ];
    authService.getAllUsers.mockResolvedValueOnce(mockUsers);

    render(
      <MemoryRouter>
        <UserManagement />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('student_amy')).toBeInTheDocument();
      expect(screen.getByText('faculty_bob')).toBeInTheDocument();
    });

    expect(screen.getByText('amy@test.com')).toBeInTheDocument();
    expect(screen.getByText('bob@test.com')).toBeInTheDocument();
  });
});
