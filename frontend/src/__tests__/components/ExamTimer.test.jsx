import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import React from 'react';
import ExamTimer from '../../components/student/ExamTimer';

describe('ExamTimer component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render remaining time formatted as mm:ss based on expiresAt', () => {
    const futureTime = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 mins ahead
    const onExpireMock = vi.fn();

    render(<ExamTimer expiresAt={futureTime} onExpire={onExpireMock} />);

    expect(screen.getByText(/Time: 05:00/)).toBeInTheDocument();
  });

  it('should call onExpire callback when timer reaches zero', () => {
    const soonExpired = new Date(Date.now() + 2000).toISOString(); // 2 seconds ahead
    const onExpireMock = vi.fn();

    render(<ExamTimer expiresAt={soonExpired} onExpire={onExpireMock} />);

    act(() => {
      vi.advanceTimersByTime(2500); // Advance past expiration
    });

    expect(screen.getByText(/Time: 00:00/)).toBeInTheDocument();
    expect(onExpireMock).toHaveBeenCalled();
  });
});
