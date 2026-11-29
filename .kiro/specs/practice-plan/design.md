# Design Document: practice-plan

## Overview

A pure `buildPracticePlan(course, today)` in `src/lib/practicePlan.ts` uses `weakCategoryIds` from strategy.ts and local-date helpers in a new `src/lib/dates.ts`. The `PracticePlan` component renders it, receiving `now` from CourseEditor's `useNow` hook.

## Architecture

```
CourseEditor (now = useNow())
  └─ PracticePlan(course, now)
        └─ buildPracticePlan(course, now)   [src/lib/practicePlan.ts]
              ├─ weakCategoryIds(course)     [src/lib/strategy.ts]
              └─ parseLocalDay / daysBetween / addDays / formatDay  [src/lib/dates.ts]
```

## Key decisions

- **Local dates.** `new Date('2026-12-01')` is UTC midnight, which is the previous day in the Americas. `parseLocalDay` reads date-only strings as local Y/M/D, and `daysBetween` diffs `Date.UTC` values, so DST changes cannot shift a day.
- **Rest day.** The last day is always short (20 min) so the student is not cramming the night before.
- **Injected clock.** The lib never calls `new Date()` for "today", so tests are fixed and reproducible.

## Interfaces

- `buildPracticePlan(course, today): PracticePlan`
- `stepMinutes(i, n)`, `stepStage(i, n)`, `STAGE_LABELS`, `MAX_PLAN_DAYS = 14`, `REST_MINUTES = 20`
- Types: `PracticeStage`, `PracticeStep`, `PracticeItemPlan`, `SkippedPracticeItem`, `PracticePlan`.

## Testing Strategy

Unit tests cover the date helpers (local parsing, impossible dates, month boundary, end-of-day deadline), the minute ramp and stages, due tomorrow / in 3 / 14 / 30 days, overdue, due today, invalid date, multiple items sorted, and nothing weak. Component tests cover rows, ticking, skipped reasons and the empty state.
