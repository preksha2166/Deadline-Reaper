# Implementation Plan: practice-plan

## Tasks

- [x] 1. Local date helpers `src/lib/dates.ts`
  - `parseLocalDay`, `dayOf`, `daysBetween`, `addDays`, `formatDay`, `deadlineMoment`.
  - _Requirements: 1.4, 1.5_

- [x] 2. Practice plan types in `src/types.ts`
  - _Requirements: 2.1, 3.1_

- [x] 3. Implement `src/lib/practicePlan.ts`
  - Import the weak rule from strategy.ts; `today` is injected.
  - _Requirements: 1.1–1.5, 2.1–2.5_

- [x] 4. Unit tests `src/lib/practicePlan.test.ts`
  - Date helpers, ramp, stages, 1/3/14/30-day plans, overdue, due today, invalid, sorting, nothing weak.
  - _Requirements: 1.1–1.5, 2.1–2.5_

- [x] 5. `useNow` hook `src/hooks/useNow.ts` (30 s refresh, interval cleaned up)
  - _Requirements: 3.1_

- [x] 6. `PracticePlan` component + CSS + tests
  - `<details>` per item, labelled checkboxes, skipped list, empty state.
  - _Requirements: 3.1–3.5_

- [x] 7. Wire into `CourseEditor`; lint, build, test
  - _Requirements: 3.1_
