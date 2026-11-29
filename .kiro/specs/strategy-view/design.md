# Design Document: strategy-view

## Overview

Steps 1–2 of `calcGrades` (normalize weights, compute Item_Weight) are extracted into an exported `buildItemEntries(course)` in `src/lib/grades.ts`. A new pure module `src/lib/strategy.ts` aggregates those entries per category and derives offset statements. `StrategyPanel` renders the result; it does no math.

## Architecture

```
CourseEditor
  └─ StrategyPanel(course)
        └─ analyzeStrategy(course)            [src/lib/strategy.ts]
              └─ categoryBreakdown(course)
                    └─ buildItemEntries(course) [src/lib/grades.ts]
```

## Components and Interfaces

### `src/lib/grades.ts`
- `export interface ItemEntry` and `export function buildItemEntries(course): ItemEntry[] | null` (null when all weights are zero). `calcGrades` now calls it; its behaviour is unchanged.

### `src/lib/strategy.ts`
- `categoryBreakdown(course): CategoryStrategy[]`
- `weakCategoryIds(course): Set<string>`, which is reused by the practice plan
- `analyzeStrategy(course): StrategyResult`
- `TRADE_STEP = 5`

### Types (`src/types.ts`)
- `CategoryStrategy`, `OffsetStatement` (discriminated union: `recover` | `trade`), `StrategyResult`.

### `src/components/StrategyPanel/`
- Table with a `<caption>` (screen-reader only) and `scope` on headers.
- Sentences are built at render time from the union; rounding is done only there.

## Worked example

Quizzes 20% (two quizzes done at 6/10 and 7/10, two left), Projects 40%, Presentation 15%, Final 25%, target 94:
- Quizzes: completedWeight 10, earned 6.5, Points_Lost 3.5, Remaining_Weight 10, weak.
- Final: Remaining_Weight 25, so recover = 3.5 / 25 × 100 = 14.0%; trade = 5 × 25 / 10 = 12.5%.

## Correctness Properties

1. For every category, completedWeight + Remaining_Weight equals its normalized weight × 100.
2. Σ earned over categories equals `calcGrades(...).earnedPoints`.
3. Every recover statement satisfies 0 < extraPercent ≤ 100.

## Testing Strategy

Unit tests in `src/lib/strategy.test.ts` cover the worked example, an empty category, a zero-weight category, weights not summing to 100, extra credit, all weights zero, extraPercent > 100 omitted, a weak category with no remaining work, nothing weak, and no remaining work. Component tests cover table order, the Weak tag, the sentences and the empty states.
