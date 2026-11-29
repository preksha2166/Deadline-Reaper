# Implementation Plan: reaper-clock

## Tasks

- [x] 1. Clock types in `src/types.ts` (`Urgency`, `Countdown`, `UpcomingDeadline`)
  - _Requirements: 1.1, 1.2_

- [x] 2. Implement `src/lib/reaperClock.ts`
  - `urgencyFor`, `countdown`, `upcomingDeadlines`, `reaperDistance`; `now` injected.
  - _Requirements: 1.1–1.5, 2.1, 2.2_

- [x] 3. Unit tests `src/lib/reaperClock.test.ts`
  - _Requirements: 1.1–1.5, 2.1, 2.2_

- [x] 4. `ReaperClock` component + CSS + tests
  - _Requirements: 3.1, 3.2_

- [x] 5. `ReaperTrack` component + CSS + tests (SVG reaper, reduced motion)
  - _Requirements: 3.3, 3.4_

- [x] 6. Wire both into `CourseEditor` (track on top, clock beside results); lint, build, test
  - _Requirements: 3.5_
