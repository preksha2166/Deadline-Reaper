/**
 * Local-calendar date helpers. `new Date('2026-12-01')` parses as UTC midnight,
 * which lands on the previous day in the Americas, so date-only strings are
 * always read as local calendar dates here.
 */

export interface LocalDay {
  y: number;
  m: number; // 0-11
  d: number;
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

/** Local calendar day of an ISO string, or null if it can't be parsed. */
export function parseLocalDay(iso: string): LocalDay | null {
  const m = DATE_ONLY.exec(iso);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    const check = new Date(y, mo, d);
    if (check.getFullYear() !== y || check.getMonth() !== mo || check.getDate() !== d) return null;
    return { y, m: mo, d };
  }
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return null;
  return dayOf(dt);
}

export function dayOf(date: Date): LocalDay {
  return { y: date.getFullYear(), m: date.getMonth(), d: date.getDate() };
}

/** Whole calendar days from `a` to `b` (negative if b is earlier). DST-safe. */
export function daysBetween(a: LocalDay, b: LocalDay): number {
  return Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / MS_PER_DAY);
}

export function addDays(day: LocalDay, n: number): LocalDay {
  return dayOf(new Date(day.y, day.m, day.d + n));
}

export function formatDay(day: LocalDay): string {
  const mm = String(day.m + 1).padStart(2, '0');
  const dd = String(day.d).padStart(2, '0');
  return `${day.y}-${mm}-${dd}`;
}

/**
 * The moment a deadline expires. A date-only due date means the end of that
 * local day (23:59:59.999); a full datetime is used as-is.
 */
export function deadlineMoment(iso: string): Date | null {
  if (DATE_ONLY.test(iso)) {
    const day = parseLocalDay(iso);
    return day ? new Date(day.y, day.m, day.d, 23, 59, 59, 999) : null;
  }
  const dt = new Date(iso);
  return isNaN(dt.getTime()) ? null : dt;
}
