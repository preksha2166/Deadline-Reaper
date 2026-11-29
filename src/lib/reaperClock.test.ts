import { describe, it, expect } from 'vitest';
import { countdown, reaperDistance, upcomingDeadlines, urgencyFor } from './reaperClock';
import type { Course, GradeResult, Verdict } from '../types';

const DAY = 86_400_000;
const NOW = new Date(2026, 10, 28, 12, 0, 0, 0); // 28 Nov 2026 12:00 local

function result(verdict: Verdict): GradeResult {
  return {
    earnedPoints: 0, completedWeight: 0, remainingWeight: 100, currentGrade: null,
    maxAchievable: 100, requiredAverage: 90, verdict, perItemRequired: [],
  };
}

function course(dueDates: string[]): Course {
  return {
    id: 'c', name: 'C', targetGrade: 90,
    categories: [{
      id: 'cat', name: 'Cat', weight: 100,
      items: [
        { id: 'done', name: 'Done', score: 90, max: 100 },
        ...dueDates.map((d, i) => ({ id: `i${i}`, name: `Item ${i}`, dueDate: d })),
      ],
    }],
  };
}

describe('urgencyFor', () => {
  it('handles every boundary', () => {
    expect(urgencyFor(7 * DAY + 1)).toBe('Calm');
    expect(urgencyFor(7 * DAY)).toBe('Near');
    expect(urgencyFor(3 * DAY)).toBe('Near');
    expect(urgencyFor(3 * DAY - 1)).toBe('Imminent');
    expect(urgencyFor(0)).toBe('Imminent');
    expect(urgencyFor(-1)).toBe('Overdue');
  });
});

describe('countdown', () => {
  it('counts to the end of the due day', () => {
    const cd = countdown('2026-11-30', NOW)!;
    // 30 Nov 23:59:59.999 − 28 Nov 12:00 = 2d 11h 59m
    expect([cd.days, cd.hours, cd.minutes]).toEqual([2, 11, 59]);
    expect(cd.urgency).toBe('Imminent');
  });

  it('uses a full datetime as-is', () => {
    const cd = countdown(new Date(NOW.getTime() + 5 * DAY + 90 * 60_000).toISOString(), NOW)!;
    expect([cd.days, cd.hours, cd.minutes]).toEqual([5, 1, 30]);
    expect(cd.urgency).toBe('Near');
  });

  it('reports overdue items with zeros and a negative total', () => {
    const cd = countdown('2026-11-20', NOW)!;
    expect(cd.urgency).toBe('Overdue');
    expect(cd.totalMs).toBeLessThan(0);
    expect([cd.days, cd.hours, cd.minutes]).toEqual([0, 0, 0]);
  });

  it('returns null for an unreadable date', () => {
    expect(countdown('2026-02-30', NOW)).toBeNull();
  });
});

describe('upcomingDeadlines', () => {
  it('sorts soonest first, overdue at the top, and skips completed items', () => {
    const list = upcomingDeadlines(course(['2026-12-20', '2026-11-01', '2026-12-02']), NOW);
    expect(list.map(d => d.dueDate)).toEqual(['2026-11-01', '2026-12-02', '2026-12-20']);
    expect(list[0].categoryName).toBe('Cat');
  });

  it('is empty when there is no remaining work', () => {
    expect(upcomingDeadlines(course([]), NOW)).toEqual([]);
  });
});

describe('reaperDistance', () => {
  it('stays far away with no remaining work', () => {
    expect(reaperDistance(course([]), result('Doomed'), NOW)).toBe(4);
  });

  it('is 4 when calm and safe', () => {
    expect(reaperDistance(course(['2026-12-20']), result('Safe'), NOW)).toBe(4);
  });

  it('moves closer for a near deadline and an at-risk verdict', () => {
    expect(reaperDistance(course(['2026-12-03']), result('AtRisk'), NOW)).toBe(2);
  });

  it('clamps to 0 for Doomed + Imminent', () => {
    expect(reaperDistance(course(['2026-11-29']), result('Doomed'), NOW)).toBe(0);
  });

  it('uses the nearest deadline only', () => {
    expect(reaperDistance(course(['2026-12-20', '2026-11-29']), result('Safe'), NOW)).toBe(2);
  });
});
