import { describe, it, expect } from 'vitest';
import { buildSampleCourse } from './sampleCourse';
import { calcGrades } from './grades';
import { weakCategoryIds } from './strategy';
import { isRemainingItem } from '../types';

const TODAY = new Date(2026, 10, 28); // 28 Nov 2026, local

function counter() {
  let n = 0;
  return () => `id-${n++}`;
}

describe('buildSampleCourse', () => {
  const course = buildSampleCourse(TODAY, counter());

  it('has the product.md categories, weights summing to 100, and target 94', () => {
    expect(course.name).toBe('Sample: Software Engineering');
    expect(course.targetGrade).toBe(94);
    expect(course.categories.map(c => [c.name, c.weight])).toEqual([
      ['Quizzes', 20], ['Projects', 40], ['Presentation', 15], ['Final', 25],
    ]);
    expect(course.categories.reduce((s, c) => s + c.weight, 0)).toBe(100);
  });

  it('sets due dates relative to today as local YYYY-MM-DD', () => {
    const dues = Object.fromEntries(
      course.categories.flatMap(c => c.items).filter(isRemainingItem).map(i => [i.name, i.dueDate]),
    );
    expect(dues).toEqual({
      'Quiz 3': '2026-11-30',     // +2
      'Project 2': '2026-12-04',  // +6
      'Quiz 4': '2026-12-07',     // +9
      'Team talk': '2026-12-10',  // +12
      'Final exam': '2026-12-16', // +18
    });
  });

  it('is At Risk with only Quizzes weak', () => {
    expect(calcGrades(course, course.targetGrade).verdict).toBe('AtRisk');
    const quizzes = course.categories.find(c => c.name === 'Quizzes')!;
    expect([...weakCategoryIds(course)]).toEqual([quizzes.id]);
  });

  it('gives every course, category and item a unique id', () => {
    const ids = [course.id, ...course.categories.flatMap(c => [c.id, ...c.items.map(i => i.id)])];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
