import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PracticePlan from './PracticePlan';
import type { Course } from '../../types';

const NOW = new Date(2026, 10, 28, 10, 0);

const course: Course = {
  id: 'c', name: 'C', targetGrade: 94,
  categories: [
    { id: 'q', name: 'Quizzes', weight: 100, items: [
      { id: 'q0', name: 'Quiz 0', score: 60, max: 100 },
      { id: 'q1', name: 'Quiz 1', dueDate: '2026-12-01' },
      { id: 'q9', name: 'Old quiz', dueDate: '2026-11-01' },
    ] },
  ],
};

describe('PracticePlan', () => {
  it('renders a checklist row per practice day', () => {
    render(<PracticePlan course={course} now={NOW} />);
    expect(screen.getByText('Quiz 1')).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    expect(screen.getByText('Light review, then rest')).toBeInTheDocument();
    expect(screen.getByText(/80 min total/)).toBeInTheDocument();
  });

  it('lets the student tick off a day', () => {
    render(<PracticePlan course={course} now={NOW} />);
    const first = screen.getAllByRole('checkbox')[0];
    fireEvent.click(first);
    expect(first).toBeChecked();
  });

  it('lists skipped items with a reason', () => {
    render(<PracticePlan course={course} now={NOW} />);
    expect(screen.getByText('Old quiz is overdue.')).toBeInTheDocument();
  });

  it('shows the empty state when nothing is weak', () => {
    render(<PracticePlan course={{ ...course, targetGrade: 50 }} now={NOW} />);
    expect(screen.getByText(/The reaper is bored/)).toBeInTheDocument();
  });
});
