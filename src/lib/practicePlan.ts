import type { Course, PracticeItemPlan, PracticePlan, PracticeStage, PracticeStep, SkippedPracticeItem } from '../types';
import { isRemainingItem } from '../types';
import { weakCategoryIds } from './strategy';
import { addDays, dayOf, daysBetween, formatDay, parseLocalDay } from './dates';

/** Longest plan, in days, built for a single item. */
export const MAX_PLAN_DAYS = 14;
export const MIN_MINUTES = 15;
export const MAX_MINUTES = 45;
/** The last day before a deadline is a short, light session. */
export const REST_MINUTES = 20;

export const STAGE_LABELS: Record<PracticeStage, string> = {
  review: 'Review notes and past mistakes',
  practice: 'Practice problems',
  mock: 'Timed mini-quiz',
  rest: 'Light review, then rest',
};

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

/**
 * Minutes for step `i` of an `n`-day plan. The final (rest) day is always
 * REST_MINUTES. The days before it ramp in a straight line from 15 to 45,
 * rounded to the nearest 5; a single practice day gets the midpoint (30).
 */
export function stepMinutes(i: number, n: number): number {
  if (i === n - 1) return REST_MINUTES;
  const practiceDays = n - 1;
  if (practiceDays === 1) return roundTo5((MIN_MINUTES + MAX_MINUTES) / 2);
  return roundTo5(MIN_MINUTES + ((MAX_MINUTES - MIN_MINUTES) * i) / (practiceDays - 1));
}

/** Stage for step `i` of an `n`-day plan. The final day is always rest. */
export function stepStage(i: number, n: number): PracticeStage {
  if (i === n - 1) return 'rest';
  const f = i / n;
  if (f < 1 / 3) return 'review';
  if (f < 2 / 3) return 'practice';
  return 'mock';
}

/**
 * Builds a gradual daily practice plan for every remaining item in a weak
 * category (completed average below the target). Deterministic: `today` is
 * passed in, never read from the clock.
 */
export function buildPracticePlan(course: Course, today: Date): PracticePlan {
  const weak = weakCategoryIds(course);
  const todayDay = dayOf(today);
  const items: PracticeItemPlan[] = [];
  const skipped: SkippedPracticeItem[] = [];

  for (const cat of course.categories) {
    if (!weak.has(cat.id)) continue;
    for (const item of cat.items) {
      if (!isRemainingItem(item)) continue;

      const due = parseLocalDay(item.dueDate);
      if (!due) {
        skipped.push({ itemId: item.id, itemName: item.name, reason: 'invalid-date' });
        continue;
      }
      const daysLeft = daysBetween(todayDay, due);
      if (daysLeft < 0) {
        skipped.push({ itemId: item.id, itemName: item.name, reason: 'overdue' });
        continue;
      }
      if (daysLeft === 0) {
        skipped.push({ itemId: item.id, itemName: item.name, reason: 'due-today' });
        continue;
      }

      const n = Math.min(daysLeft, MAX_PLAN_DAYS);
      const steps: PracticeStep[] = [];
      for (let i = 0; i < n; i++) {
        const stage = stepStage(i, n);
        steps.push({
          date: formatDay(addDays(due, i - n)),
          stage,
          label: STAGE_LABELS[stage],
          minutes: stepMinutes(i, n),
        });
      }
      items.push({ itemId: item.id, itemName: item.name, categoryName: cat.name, dueDate: item.dueDate, steps });
    }
  }

  items.sort((a, b) => (a.steps[a.steps.length - 1].date < b.steps[b.steps.length - 1].date ? -1 : 1));
  return { items, skipped };
}
