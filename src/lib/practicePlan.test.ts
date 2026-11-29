import { describe, it, expect } from 'vitest';
import { buildPracticePlan, stepMinutes, stepStage } from './practicePlan';
import { daysBetween, parseLocalDay, deadlineMoment } from './dates';
import type { Course, RemainingItem } from '../types';

const TODAY = new Date(2026, 10, 28, 10, 0); // 28 Nov 2026, 10:00 local

function course(remaining: RemainingItem[], quizAvg = 60, target = 94): Course {
  return {
    id: 'c', name: 'C', targetGrade: target,
    categories: [
      { id: 'q', name: 'Quizzes', weight: 50, items: [
        { id: 'done', name: 'Quiz 0', score: quizAvg, max: 100 },
        ...remaining,
      ] },
      { id: 'p', name: 'Projects', weight: 50, items: [
        { id: 'p1', name: 'Project 1', score: 100, max: 100 },
        { id: 'p2', name: 'Project 2', dueDate: '2026-12-05' },
      ] },
    ],
  };
}

const due = (id: string, dueDate: string): RemainingItem => ({ id, name: id, dueDate });

describe('date helpers', () => {
  it('reads YYYY-MM-DD as a local date, not UTC', () => {
    expect(parseLocalDay('2026-12-01')).toEqual({ y: 2026, m: 11, d: 1 });
  });
  it('rejects impossible dates', () => {
    expect(parseLocalDay('2026-02-30')).toBeNull();
    expect(parseLocalDay('nonsense')).toBeNull();
  });
  it('counts days across a month boundary', () => {
    expect(daysBetween({ y: 2026, m: 10, d: 28 }, { y: 2026, m: 11, d: 3 })).toBe(5);
  });
  it('treats a date-only deadline as the end of that day', () => {
    const m = deadlineMoment('2026-12-01')!;
    expect([m.getDate(), m.getHours(), m.getMinutes()]).toEqual([1, 23, 59]);
  });
});

describe('stepMinutes / stepStage', () => {
  it('ramps the practice days from 15 to 45 minutes, then a short rest day', () => {
    expect(stepMinutes(0, 7)).toBe(15);
    expect(stepMinutes(3, 7)).toBe(35); // 15 + 30 * 3/5 = 33 → 35
    expect(stepMinutes(5, 7)).toBe(45);
    expect(stepMinutes(6, 7)).toBe(20);
  });
  it('gives a one-day plan a 20-minute rest day', () => {
    expect(stepMinutes(0, 1)).toBe(20);
  });
  it('gives a single practice day the midpoint', () => {
    expect(stepMinutes(0, 2)).toBe(30);
  });
  it('always ends on rest', () => {
    expect(stepStage(0, 1)).toBe('rest');
    expect(stepStage(5, 6)).toBe('rest');
  });
  it('moves through review → practice → mock', () => {
    const stages = Array.from({ length: 9 }, (_, i) => stepStage(i, 9));
    expect(stages).toEqual(['review', 'review', 'review', 'practice', 'practice', 'practice', 'mock', 'mock', 'rest']);
  });
});

describe('buildPracticePlan', () => {
  it('only plans items in weak categories', () => {
    const plan = buildPracticePlan(course([due('q1', '2026-12-05')]), TODAY);
    expect(plan.items.map(i => i.itemId)).toEqual(['q1']); // Projects (100%) is not weak
  });

  it('due tomorrow → a single rest day today', () => {
    const plan = buildPracticePlan(course([due('q1', '2026-11-29')]), TODAY);
    expect(plan.items[0].steps).toEqual([
      { date: '2026-11-28', stage: 'rest', label: 'Light review, then rest', minutes: 20 },
    ]);
  });

  it('due in 3 days → 3 steps ending the day before', () => {
    const steps = buildPracticePlan(course([due('q1', '2026-12-01')]), TODAY).items[0].steps;
    expect(steps.map(s => s.date)).toEqual(['2026-11-28', '2026-11-29', '2026-11-30']);
    expect(steps.map(s => s.minutes)).toEqual([15, 45, 20]);
    expect(steps[2].stage).toBe('rest');
  });

  it('due in 14 days → starts today', () => {
    const steps = buildPracticePlan(course([due('q1', '2026-12-12')]), TODAY).items[0].steps;
    expect(steps).toHaveLength(14);
    expect(steps[0].date).toBe('2026-11-28');
    expect(steps[13].date).toBe('2026-12-11');
  });

  it('due in 30 days → capped at 14 days before the deadline', () => {
    const steps = buildPracticePlan(course([due('q1', '2026-12-28')]), TODAY).items[0].steps;
    expect(steps).toHaveLength(14);
    expect(steps[0].date).toBe('2026-12-14');
  });

  it('skips overdue, due-today and invalid dates with a reason', () => {
    const plan = buildPracticePlan(course([
      due('late', '2026-11-20'),
      due('now', '2026-11-28'),
      due('bad', '2026-13-01'),
    ]), TODAY);
    expect(plan.items).toEqual([]);
    expect(plan.skipped.map(s => [s.itemId, s.reason])).toEqual([
      ['late', 'overdue'], ['now', 'due-today'], ['bad', 'invalid-date'],
    ]);
  });

  it('plans every remaining item in a weak category, soonest first', () => {
    const plan = buildPracticePlan(course([due('q2', '2026-12-10'), due('q1', '2026-12-02')]), TODAY);
    expect(plan.items.map(i => i.itemId)).toEqual(['q1', 'q2']);
  });

  it('returns an empty plan when nothing is weak', () => {
    const plan = buildPracticePlan(course([due('q1', '2026-12-05')], 100), TODAY);
    expect(plan).toEqual({ items: [], skipped: [] });
  });
});
