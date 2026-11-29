import type { Countdown, Course, GradeResult, UpcomingDeadline, Urgency } from '../types';
import { isRemainingItem } from '../types';
import { deadlineMoment } from './dates';

const MS_MINUTE = 60_000;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

/** Furthest the reaper can be (no danger at all). */
export const REAPER_MAX_DISTANCE = 4;

export function urgencyFor(totalMs: number): Urgency {
  if (totalMs < 0) return 'Overdue';
  if (totalMs > 7 * MS_DAY) return 'Calm';
  if (totalMs >= 3 * MS_DAY) return 'Near';
  return 'Imminent';
}

/**
 * Time left until a deadline. A date-only due date expires at the end of that
 * local day. Returns null if the date can't be read.
 */
export function countdown(dueDate: string, now: Date): Countdown | null {
  const moment = deadlineMoment(dueDate);
  if (!moment) return null;
  const totalMs = moment.getTime() - now.getTime();
  const left = Math.max(0, totalMs);
  return {
    days: Math.floor(left / MS_DAY),
    hours: Math.floor((left % MS_DAY) / MS_HOUR),
    minutes: Math.floor((left % MS_HOUR) / MS_MINUTE),
    totalMs,
    urgency: urgencyFor(totalMs),
  };
}

/** Every remaining item with a readable due date, soonest (or most overdue) first. */
export function upcomingDeadlines(course: Course, now: Date): UpcomingDeadline[] {
  const list: UpcomingDeadline[] = [];
  for (const cat of course.categories) {
    for (const item of cat.items) {
      if (!isRemainingItem(item)) continue;
      const cd = countdown(item.dueDate, now);
      if (!cd) continue;
      list.push({ itemId: item.id, itemName: item.name, categoryName: cat.name, dueDate: item.dueDate, countdown: cd });
    }
  }
  return list.sort((a, b) => a.countdown.totalMs - b.countdown.totalMs);
}

const URGENCY_PENALTY: Record<Urgency, number> = { Calm: 0, Near: 1, Imminent: 2, Overdue: 2 };

/**
 * How far away the reaper is, 0 (at the door) to 4 (far away). It comes
 * closer as the nearest deadline approaches and as the verdict gets worse.
 * With no remaining work the reaper stays at 4: nothing more can change.
 */
export function reaperDistance(course: Course, result: GradeResult, now: Date): number {
  const deadlines = upcomingDeadlines(course, now);
  if (deadlines.length === 0) return REAPER_MAX_DISTANCE;

  let distance = REAPER_MAX_DISTANCE;
  distance -= URGENCY_PENALTY[deadlines[0].countdown.urgency];
  if (result.verdict === 'AtRisk') distance -= 1;
  if (result.verdict === 'Doomed') distance -= 2;
  return Math.min(REAPER_MAX_DISTANCE, Math.max(0, distance));
}
