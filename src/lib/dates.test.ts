import { describe, it, expect } from 'vitest';
import { addDays, daysBetween, deadlineMoment, formatDay, parseLocalDay } from './dates';

describe('parseLocalDay', () => {
  it('reads a date-only string as that local calendar day (not UTC midnight)', () => {
    expect(parseLocalDay('2026-12-01')).toEqual({ y: 2026, m: 11, d: 1 });
  });

  it('rejects impossible calendar dates', () => {
    expect(parseLocalDay('2026-02-30')).toBeNull();
    expect(parseLocalDay('2026-13-01')).toBeNull();
    expect(parseLocalDay('2026-00-10')).toBeNull();
  });

  it('accepts Feb 29 only in leap years', () => {
    expect(parseLocalDay('2028-02-29')).toEqual({ y: 2028, m: 1, d: 29 });
    expect(parseLocalDay('2027-02-29')).toBeNull();
  });

  it('uses the local day of a full datetime', () => {
    expect(parseLocalDay('2026-12-01T10:30:00')).toEqual({ y: 2026, m: 11, d: 1 });
  });

  it('returns null for unparseable input', () => {
    expect(parseLocalDay('')).toBeNull();
    expect(parseLocalDay('next friday')).toBeNull();
  });
});

describe('daysBetween', () => {
  it('counts whole days, negative when b is earlier', () => {
    expect(daysBetween({ y: 2026, m: 11, d: 1 }, { y: 2026, m: 11, d: 11 })).toBe(10);
    expect(daysBetween({ y: 2026, m: 11, d: 11 }, { y: 2026, m: 11, d: 1 })).toBe(-10);
    expect(daysBetween({ y: 2026, m: 11, d: 1 }, { y: 2026, m: 11, d: 1 })).toBe(0);
  });

  it('crosses month and year boundaries', () => {
    expect(daysBetween({ y: 2026, m: 11, d: 31 }, { y: 2027, m: 0, d: 1 })).toBe(1);
    expect(daysBetween({ y: 2028, m: 1, d: 28 }, { y: 2028, m: 2, d: 1 })).toBe(2);
  });

  it('is not thrown off by DST changes', () => {
    // US DST: 8 Mar 2026 (spring forward) and 1 Nov 2026 (fall back)
    expect(daysBetween({ y: 2026, m: 2, d: 7 }, { y: 2026, m: 2, d: 9 })).toBe(2);
    expect(daysBetween({ y: 2026, m: 9, d: 31 }, { y: 2026, m: 10, d: 2 })).toBe(2);
  });
});

describe('addDays', () => {
  it('rolls over months and years', () => {
    expect(addDays({ y: 2026, m: 11, d: 30 }, 3)).toEqual({ y: 2027, m: 0, d: 2 });
    expect(addDays({ y: 2026, m: 0, d: 31 }, 1)).toEqual({ y: 2026, m: 1, d: 1 });
  });

  it('goes backwards with a negative n', () => {
    expect(addDays({ y: 2027, m: 0, d: 1 }, -1)).toEqual({ y: 2026, m: 11, d: 31 });
  });

  it('lands on the next calendar day across a DST change', () => {
    expect(addDays({ y: 2026, m: 2, d: 7 }, 1)).toEqual({ y: 2026, m: 2, d: 8 });
    expect(addDays({ y: 2026, m: 10, d: 1 }, 1)).toEqual({ y: 2026, m: 10, d: 2 });
  });
});

describe('formatDay', () => {
  it('zero-pads month and day', () => {
    expect(formatDay({ y: 2026, m: 0, d: 5 })).toBe('2026-01-05');
    expect(formatDay({ y: 2026, m: 11, d: 31 })).toBe('2026-12-31');
  });

  it('round-trips with parseLocalDay', () => {
    for (const iso of ['2026-01-01', '2026-03-08', '2028-02-29', '2026-12-31']) {
      expect(formatDay(parseLocalDay(iso)!)).toBe(iso);
    }
  });
});

describe('deadlineMoment', () => {
  it('treats a date-only due date as the end of that local day', () => {
    const m = deadlineMoment('2026-12-01')!;
    expect(m.getFullYear()).toBe(2026);
    expect(m.getMonth()).toBe(11);
    expect(m.getDate()).toBe(1);
    expect([m.getHours(), m.getMinutes(), m.getSeconds(), m.getMilliseconds()]).toEqual([23, 59, 59, 999]);
  });

  it('uses a full datetime as-is', () => {
    expect(deadlineMoment('2026-12-01T09:15:00')!.getTime()).toBe(new Date(2026, 11, 1, 9, 15).getTime());
    expect(deadlineMoment('2026-12-01T09:15:00Z')!.toISOString()).toBe('2026-12-01T09:15:00.000Z');
  });

  it('returns null for impossible or unparseable dates', () => {
    expect(deadlineMoment('2026-02-30')).toBeNull();
    expect(deadlineMoment('soon')).toBeNull();
  });
});
