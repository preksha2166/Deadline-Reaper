import { describe, it, expect } from 'vitest';
import { parseLocalDay } from './dates';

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
