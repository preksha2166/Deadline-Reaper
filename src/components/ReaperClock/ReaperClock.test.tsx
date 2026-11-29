import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ReaperClock, { formatCountdown } from './ReaperClock';
import type { Course } from '../../types';

const NOW = new Date(2026, 10, 28, 12, 0);

const course: Course = {
  id: 'c', name: 'C', targetGrade: 90,
  categories: [{
    id: 'cat', name: 'Projects', weight: 100, items: [
      { id: 'a', name: 'Late essay', dueDate: '2026-11-20' },
      { id: 'b', name: 'Project 2', dueDate: '2026-11-29' },
      { id: 'c', name: 'Final', dueDate: '2026-12-20' },
    ],
  }],
};

describe('formatCountdown', () => {
  it('drops leading zero units', () => {
    expect(formatCountdown({ days: 2, hours: 3, minutes: 4, totalMs: 1, urgency: 'Imminent' })).toBe('2d 3h 4m');
    expect(formatCountdown({ days: 0, hours: 3, minutes: 4, totalMs: 1, urgency: 'Imminent' })).toBe('3h 4m');
    expect(formatCountdown({ days: 0, hours: 0, minutes: 4, totalMs: 1, urgency: 'Imminent' })).toBe('4m');
    expect(formatCountdown({ days: 0, hours: 0, minutes: 0, totalMs: -1, urgency: 'Overdue' })).toBe('Overdue');
  });
});

describe('ReaperClock', () => {
  it('lists deadlines soonest first with a text urgency label', () => {
    render(<ReaperClock course={course} now={NOW} />);
    const rows = screen.getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('Late essay');
    expect(rows[0]).toHaveTextContent('Overdue');
    expect(rows[1]).toHaveTextContent('Project 2');
    expect(rows[1]).toHaveTextContent('1d 11h 59m');
    expect(rows[1]).toHaveTextContent('Imminent');
    expect(rows[2]).toHaveTextContent('Calm');
  });

  it('shows an empty state with no deadlines', () => {
    render(<ReaperClock course={{ ...course, categories: [] }} now={NOW} />);
    expect(screen.getByText(/nothing to count/)).toBeInTheDocument();
  });
});
