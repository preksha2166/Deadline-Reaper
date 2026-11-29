# Requirements Document

## Introduction

The practice plan (feature #6 in product.md) gives the student small, gradual daily practice steps for each remaining item in a weak category, building up to its deadline. It is fully deterministic: there is no AI and no randomness, and "today" is passed in.

## Glossary

- **Weak_Category**: as defined in the strategy-view spec (Completed_Average below the target grade). The rule is imported from `src/lib/strategy.ts`, not redefined.
- **Days_Left**: whole local calendar days from today to an item's due date.
- **Plan_Length**: min(Days_Left, 14).

## Requirements

### Requirement 1: Which items get a plan

#### Acceptance Criteria

1. THE System SHALL build a plan only for RemainingItems in Weak_Categories.
2. WHEN Days_Left < 0, THE System SHALL skip the item with reason `overdue`.
3. WHEN Days_Left = 0, THE System SHALL skip the item with reason `due-today`.
4. WHEN the due date cannot be parsed, THE System SHALL skip the item with reason `invalid-date`.
5. THE System SHALL read `YYYY-MM-DD` due dates as local calendar dates, not UTC.

### Requirement 2: Plan shape

#### Acceptance Criteria

1. THE System SHALL produce one step per day for Plan_Length days, ending the day before the due date.
2. THE final step SHALL always be "Light review, then rest" at 20 minutes.
3. THE days before it SHALL ramp in a straight line from 15 to 45 minutes, rounded to the nearest 5; a single practice day gets 30.
4. Steps SHALL move through stages by position i / Plan_Length: under 1/3 "Review notes and past mistakes", under 2/3 "Practice problems", otherwise "Timed mini-quiz".
5. Item plans SHALL be ordered by due date, soonest first.

### Requirement 3: Practice plan panel

#### Acceptance Criteria

1. THE System SHALL group steps by item, with category, due date, day count and total minutes.
2. EACH step SHALL be a labelled checkbox row (date, label, minutes); ticks are UI state only and are not persisted.
3. Skipped items SHALL be listed with a plain-language reason.
4. WHEN there is nothing to plan, THE System SHALL show "No practice needed. The reaper is bored."
5. Dates SHALL be formatted with `Intl.DateTimeFormat`; no date library.
