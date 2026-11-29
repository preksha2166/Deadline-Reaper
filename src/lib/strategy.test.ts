import { describe, it, expect } from 'vitest';
import { analyzeStrategy, categoryBreakdown, weakCategoryIds } from './strategy';
import type { Course, OffsetStatement } from '../types';

const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01);

// Quizzes 20% (2 done at 60%, 2 remaining), Projects 40% (1 done at 95%, 1 remaining),
// Presentation 15% (remaining), Final 25% (remaining). Target 94.
const sample: Course = {
  id: 'c', name: 'Sample', targetGrade: 94,
  categories: [
    { id: 'q', name: 'Quizzes', weight: 20, items: [
      { id: 'q1', name: 'Quiz 1', score: 6, max: 10 },
      { id: 'q2', name: 'Quiz 2', score: 6, max: 10 },
      { id: 'q3', name: 'Quiz 3', dueDate: '2026-12-01', max: 10 },
      { id: 'q4', name: 'Quiz 4', dueDate: '2026-12-08', max: 10 },
    ] },
    { id: 'p', name: 'Projects', weight: 40, items: [
      { id: 'p1', name: 'Project 1', score: 95, max: 100 },
      { id: 'p2', name: 'Project 2', dueDate: '2026-12-10', max: 100 },
    ] },
    { id: 'pr', name: 'Presentation', weight: 15, items: [
      { id: 'pr1', name: 'Talk', dueDate: '2026-12-05' },
    ] },
    { id: 'f', name: 'Final', weight: 25, items: [
      { id: 'f1', name: 'Final exam', dueDate: '2026-12-15' },
    ] },
  ],
};

function find(offsets: OffsetStatement[], kind: string, strong: string, weak: string) {
  return offsets.find(o => o.kind === kind && o.strongCategoryId === strong && o.weakCategoryId === weak);
}

describe('categoryBreakdown', () => {
  it('splits each category into completed and remaining weight', () => {
    const cats = categoryBreakdown(sample);
    const q = cats.find(c => c.categoryId === 'q')!;
    close(q.completedWeight, 10);
    close(q.remainingWeight, 10);
    close(q.earned, 6);
    close(q.completedAverage!, 60);
    close(q.pointsLost, 4);
    close(q.leverage, 0.1);
    expect(q.isWeak).toBe(true);

    const p = cats.find(c => c.categoryId === 'p')!;
    close(p.completedAverage!, 95);
    expect(p.isWeak).toBe(false);
  });

  it('treats an empty category as all remaining with no average', () => {
    const course: Course = { ...sample, categories: [
      { id: 'a', name: 'A', weight: 50, items: [] },
      { id: 'b', name: 'B', weight: 50, items: [{ id: 'b1', name: 'B1', score: 50, max: 100 }] },
    ] };
    const a = categoryBreakdown(course).find(c => c.categoryId === 'a')!;
    close(a.remainingWeight, 50);
    expect(a.completedAverage).toBeNull();
    expect(a.isWeak).toBe(false);
  });

  it('leaves out zero-weight categories', () => {
    const course: Course = { ...sample, categories: [
      ...sample.categories,
      { id: 'z', name: 'Bonus', weight: 0, items: [{ id: 'z1', name: 'Z', score: 0, max: 10 }] },
    ] };
    expect(categoryBreakdown(course).some(c => c.categoryId === 'z')).toBe(false);
  });

  it('normalizes weights that do not sum to 100', () => {
    const course: Course = { ...sample, categories: [
      { id: 'a', name: 'A', weight: 30, items: [{ id: 'a1', name: 'A1', score: 50, max: 100 }] },
      { id: 'b', name: 'B', weight: 30, items: [{ id: 'b1', name: 'B1', dueDate: '2026-12-01' }] },
    ] };
    const cats = categoryBreakdown(course);
    close(cats[0].completedWeight, 50);
    close(cats[1].remainingWeight, 50);
  });

  it('counts extra credit as-is and never reports negative points lost', () => {
    const course: Course = { ...sample, categories: [
      { id: 'a', name: 'A', weight: 100, items: [{ id: 'a1', name: 'A1', score: 150, max: 100 }] },
    ] };
    const a = categoryBreakdown(course)[0];
    close(a.completedAverage!, 150);
    expect(a.pointsLost).toBe(0);
  });

  it('returns nothing when all weights are zero', () => {
    const course: Course = { ...sample, categories: [{ id: 'a', name: 'A', weight: 0, items: [] }] };
    expect(categoryBreakdown(course)).toEqual([]);
    expect(analyzeStrategy(course)).toEqual({ categories: [], offsets: [] });
  });
});

describe('analyzeStrategy', () => {
  it('sorts categories by leverage, highest first', () => {
    const names = analyzeStrategy(sample).categories.map(c => c.name);
    expect(names).toEqual(['Final', 'Projects', 'Presentation', 'Quizzes']);
  });

  it('builds recover statements from weak to strong categories', () => {
    const viaFinal = find(analyzeStrategy(sample).offsets, 'recover', 'f', 'q');
    if (viaFinal?.kind !== 'recover') throw new Error('missing recover');
    close(viaFinal.pointsLost, 4);
    close(viaFinal.extraPercent, 16); // 4 / 25 * 100
  });

  it('builds trade statements when the weak category still has work left', () => {
    const trade = find(analyzeStrategy(sample).offsets, 'trade', 'p', 'q');
    if (trade?.kind !== 'trade') throw new Error('missing trade');
    expect(trade.extraPercent).toBe(5);
    close(trade.offsetPercent, 10); // 5 * 20 / 10
  });

  it('skips recover statements that would need more than 100% extra', () => {
    const course: Course = { ...sample, targetGrade: 90, categories: [
      { id: 'w', name: 'Weak', weight: 90, items: [{ id: 'w1', name: 'W', score: 0, max: 100 }] },
      { id: 's', name: 'Small', weight: 10, items: [{ id: 's1', name: 'S', dueDate: '2026-12-01' }] },
    ] };
    expect(find(analyzeStrategy(course).offsets, 'recover', 's', 'w')).toBeUndefined();
  });

  it('gives no trade statement for a weak category with no remaining work', () => {
    const course: Course = { ...sample, categories: [
      { id: 'w', name: 'Weak', weight: 50, items: [{ id: 'w1', name: 'W', score: 50, max: 100 }] },
      { id: 's', name: 'Strong', weight: 50, items: [{ id: 's1', name: 'S', dueDate: '2026-12-01' }] },
    ] };
    const { offsets } = analyzeStrategy(course);
    expect(offsets.some(o => o.kind === 'trade')).toBe(false);
    expect(find(offsets, 'recover', 's', 'w')).toBeDefined();
  });

  it('has no offsets when nothing is weak (target already safe)', () => {
    const course: Course = { ...sample, targetGrade: 50 };
    expect(analyzeStrategy(course).offsets).toEqual([]);
    expect(weakCategoryIds(course).size).toBe(0);
  });

  it('has no offsets when there is no remaining work anywhere', () => {
    const course: Course = { ...sample, categories: [
      { id: 'a', name: 'A', weight: 50, items: [{ id: 'a1', name: 'A1', score: 50, max: 100 }] },
      { id: 'b', name: 'B', weight: 50, items: [{ id: 'b1', name: 'B1', score: 100, max: 100 }] },
    ] };
    expect(analyzeStrategy(course).offsets).toEqual([]);
  });

  it('weakCategoryIds returns the weak categories', () => {
    expect([...weakCategoryIds(sample)]).toEqual(['q']);
  });
});
