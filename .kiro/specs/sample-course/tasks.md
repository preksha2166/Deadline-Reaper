# Implementation Plan: sample-course

## Overview

Add a pure sample-course builder, expose it through `useCourses`, and show a "Load sample course" button when the course list is empty.

## Tasks

- [ ] 1. Implement `buildSampleCourse` in `src/lib/sampleCourse.ts`
  - Pure function `buildSampleCourse(today: Date, makeId: () => string): Course`, with no React imports.
  - Exact categories, items, scores and relative due dates from Requirement 1.
  - Use `dayOf`, `addDays` and `formatDay` from `src/lib/dates.ts`.
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2. Unit tests `src/lib/sampleCourse.test.ts`
  - Fixed `today`, counter id generator. Check weights sum to 100, target 94, due-date offsets, verdict AtRisk, only Quizzes weak, unique ids.
  - _Requirements: 1.1, 1.2, 1.4_

- [ ] 3. Add `addSampleCourse(): string` to `useCourses`
  - Add it to the `UseCourses` interface; append the course, call `save`, return its id.
  - _Requirements: 2.2_

- [ ] 4. "Load sample course" button
  - `CourseList`: optional `onLoadSample` prop; render the button only when `courses.length === 0`.
  - `App.tsx`: `handleLoadSample` calls `actions.addSampleCourse()` and selects the new id.
  - _Requirements: 2.1, 2.2, 2.3_

- [ ] 5. Final check
  - Run `npm run lint`, `npm run build` and `npm run test`; fix anything that fails.
  - _Requirements: 1.4, 2.1_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2", "3"] },
    { "id": 2, "tasks": ["4"] },
    { "id": 3, "tasks": ["5"] }
  ]
}
```
