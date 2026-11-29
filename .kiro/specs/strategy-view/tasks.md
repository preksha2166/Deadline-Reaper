# Implementation Plan: strategy-view

## Overview

Extract the shared item weighting, add the pure strategy module with tests, then render it in a StrategyPanel inside CourseEditor.

## Tasks

- [x] 1. Extract `buildItemEntries` from `calcGrades`
  - Export `ItemEntry` and `buildItemEntries(course)` from `src/lib/grades.ts`; `calcGrades` calls it.
  - Existing grade tests must pass unchanged.
  - _Requirements: 1.2_

- [x] 2. Add strategy types to `src/types.ts`
  - `CategoryStrategy`, `OffsetStatement`, `StrategyResult`.
  - _Requirements: 1.1, 2.1, 2.3_

- [x] 3. Implement `src/lib/strategy.ts`
  - `categoryBreakdown`, `weakCategoryIds`, `analyzeStrategy`, `TRADE_STEP`.
  - Pure, no React, no rounding.
  - _Requirements: 1.1, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 2.4_

- [x] 4. Unit tests `src/lib/strategy.test.ts`
  - Worked example, empty category, zero-weight category, weights ≠ 100, extra credit, all-zero weights, extraPercent > 100, weak with no remaining work, nothing weak, no remaining work. Tolerance 0.01.
  - _Requirements: 1.1–1.6, 2.1–2.4_

- [x] 5. `StrategyPanel` component + CSS module
  - Leverage table, Weak text tag, offset sentences, empty states.
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 6. Component tests `StrategyPanel.test.tsx`
  - _Requirements: 3.1–3.5_

- [x] 7. Wire into `CourseEditor` and run `npm run lint`, `npm run build`, `npm run test`
  - _Requirements: 3.1_
