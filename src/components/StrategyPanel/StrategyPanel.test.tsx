import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StrategyPanel from './StrategyPanel';
import type { Course } from '../../types';

const course: Course = {
  id: 'c', name: 'Sample', targetGrade: 94,
  categories: [
    { id: 'q', name: 'Quizzes', weight: 20, items: [
      { id: 'q1', name: 'Quiz 1', score: 6, max: 10 },
      { id: 'q2', name: 'Quiz 2', dueDate: '2026-12-01', max: 10 },
    ] },
    { id: 'f', name: 'Final', weight: 80, items: [
      { id: 'f1', name: 'Final exam', dueDate: '2026-12-15' },
    ] },
  ],
};

describe('StrategyPanel', () => {
  it('lists categories by leverage and marks weak ones with text', () => {
    render(<StrategyPanel course={course} />);
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows[0]).toHaveTextContent('Final');
    expect(rows[1]).toHaveTextContent('Quizzes');
    expect(rows[1]).toHaveTextContent('Weak');
    expect(rows[0]).toHaveTextContent('+8.0 pts');
    expect(screen.getByRole('columnheader', { name: 'Payoff per +10%' })).toBeInTheDocument();
  });

  it('shows offset statements', () => {
    render(<StrategyPanel course={course} />);
    // Quizzes lost 4 points; Final has 80 points left → 5% extra recovers it
    expect(screen.getByText(/An extra 5\.0% on your remaining Final work/)).toBeInTheDocument();
    // 5 * 80 / 10 = 40
    expect(screen.getByText(/Each extra 5% on Final offsets 40\.0% lost on the rest of Quizzes/)).toBeInTheDocument();
  });

  it('shows the empty state when nothing is weak', () => {
    render(<StrategyPanel course={{ ...course, targetGrade: 50 }} />);
    expect(screen.getByText(/The reaper sees no weakness/)).toBeInTheDocument();
  });

  it('asks for categories when there are none', () => {
    render(<StrategyPanel course={{ ...course, categories: [] }} />);
    expect(screen.getByText(/Add weighted categories/)).toBeInTheDocument();
  });
});
