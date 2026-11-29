# Design Document: reaper-clock

## Architecture

```
CourseEditor (now = useNow(), result = calcGrades(...))
  ├─ ReaperTrack(distance = reaperDistance(course, result, now))
  └─ ReaperClock(course, now)
        └─ upcomingDeadlines(course, now) → countdown(dueDate, now)   [src/lib/reaperClock.ts]
                                               └─ deadlineMoment       [src/lib/dates.ts]
```

## Interfaces

- `urgencyFor(totalMs): Urgency`
- `countdown(dueDate, now): Countdown | null`
- `upcomingDeadlines(course, now): UpcomingDeadline[]`
- `reaperDistance(course, result, now): number`, `REAPER_MAX_DISTANCE = 4`
- Types: `Urgency`, `Countdown`, `UpcomingDeadline`.

## UI notes

- `ReaperClock`: urgency icons are moon (Calm), hourglass (Near), fire (Imminent) and skull (Overdue), always next to the urgency word. Imminent rows glow red.
- `ReaperTrack`: an inline SVG hooded reaper with a scythe, positioned with a CSS custom property `--slot` (0–4) and a `left` transition. At distance ≤ 1 it glows red and slowly looms. A graduate-cap emoji marks the student's end of the track. The track has `role="img"` with a text label, and the message is `aria-live="polite"`.

## Testing Strategy

Unit tests cover every urgency boundary (7 d, 3 d, 0, −1 ms), end-of-day countdown, full datetime, overdue, invalid date, sort order, no remaining work, calm+safe = 4, near+at-risk = 2, doomed+imminent clamped to 0, and the nearest deadline only. Component tests use a fixed `now`.
