# Design Document: sample-course

## Architecture

```
CourseList ──(onLoadSample)──▶ App.handleLoadSample
                                 └─ actions.addSampleCourse() → new course id → setSelectedId
useCourses.addSampleCourse
  └─ buildSampleCourse(new Date(), uuid)    [src/lib/sampleCourse.ts]
       └─ addDays / formatDay / dayOf        [src/lib/dates.ts]
```

## Interfaces

### `src/lib/sampleCourse.ts` (new)
```ts
export function buildSampleCourse(today: Date, makeId: () => string): Course;
```
Pure. Reuses `dayOf`, `addDays` and `formatDay` from `src/lib/dates.ts` for due dates.

### `src/hooks/useCourses.ts`
Add `addSampleCourse: () => string` to `UseCourses`. It appends `buildSampleCourse(new Date(), uuid)`, saves, and returns the new course id.

### `src/components/CourseList/CourseList.tsx`
New optional prop `onLoadSample?: () => void`. When `courses.length === 0` and the prop is given, render `<button type="button">Load sample course</button>` under the empty list, styled like the existing Add button.

### `src/App.tsx`
`handleLoadSample()` calls `actions.addSampleCourse()` and selects the returned id.

## Testing Strategy

`src/lib/sampleCourse.test.ts`, with a fixed `today` (e.g. `new Date(2026, 10, 28)`) and a counter id generator:
- 4 categories with weights summing to 100, and target 94
- due dates are today +2 / +6 / +9 / +12 / +18 as `YYYY-MM-DD`
- `calcGrades(course, 94).verdict === 'AtRisk'`
- `weakCategoryIds(course)` contains only the Quizzes category id
- all ids are unique
