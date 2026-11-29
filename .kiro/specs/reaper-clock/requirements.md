# Requirements Document

## Introduction

The reaper clock (feature #7 in product.md) counts down to every upcoming deadline. Alongside it, the theme rule "the reaper approaches as deadlines get closer and the grade gap gets bigger" is implemented as a reaper that moves along a five-step track.

## Glossary

- **Deadline_Moment**: the end of the due day (23:59:59.999 local) for a `YYYY-MM-DD` due date, or the exact time for a full ISO datetime.
- **Urgency**: `Calm` (> 7 days left), `Near` (3–7 days inclusive), `Imminent` (< 3 days, including exactly now), `Overdue` (past).
- **Reaper_Distance**: an integer 0 (at the door) to 4 (far away).

## Requirements

### Requirement 1: Countdown

#### Acceptance Criteria

1. THE System SHALL compute days, hours, minutes and total milliseconds until the Deadline_Moment, given an injected `now`.
2. THE System SHALL classify Urgency with the boundaries in the glossary.
3. WHEN overdue, THE System SHALL report zero days/hours/minutes and a negative total.
4. WHEN the due date cannot be parsed, THE System SHALL return null and leave the item out of the list.
5. THE System SHALL list every RemainingItem soonest first (overdue at the top).

### Requirement 2: Reaper distance

#### Acceptance Criteria

1. THE System SHALL start at 4 and subtract by the nearest deadline's Urgency (Near 1, Imminent 2, Overdue 2) and by verdict (At Risk 1, Doomed 2), clamped to 0–4.
2. WHEN there is no remaining work, Reaper_Distance SHALL be 4.

### Requirement 3: UI

#### Acceptance Criteria

1. The clock SHALL refresh at least every 30 seconds and clean up its timer.
2. Each deadline row SHALL show the countdown (e.g. "2d 4h 13m" or "Overdue"), the due date, and the Urgency as text plus an icon, not colour alone.
3. The track SHALL show the reaper at the slot for Reaper_Distance, with a screen-reader label such as "The reaper is 2 steps away (out of 4)." and a short spooky message.
4. Movement and looming animation SHALL be disabled under `prefers-reduced-motion`.
5. The track SHALL sit at the top of the course view; the clock SHALL sit beside the results.
