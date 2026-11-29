# Requirements Document

## Introduction

The strategy view (feature #5 in product.md) shows the student which grading categories return the most final-grade points per extra percent of effort, and how scoring higher in strong categories can make up for points already lost in a weak one. All math is deterministic and reuses the item weighting from `calcGrades`.

## Glossary

- **Remaining_Weight (category)**: grade points (0–100 scale) still up for grabs in a category, i.e. the sum of Item_Weight over its RemainingItems (an empty category counts as fully remaining).
- **Completed_Average**: earned / completedWeight × 100 for a category; null when nothing is graded.
- **Points_Lost**: completedWeight − earned for a category, never below 0.
- **Leverage**: Remaining_Weight / 100, the grade points gained per +1% on that category's remaining work.
- **Weak_Category**: a category whose Completed_Average is below the course target grade.
- **Offset_Statement**: a sentence that describes how extra effort in one category compensates for another.

## Requirements

### Requirement 1: Category breakdown

**User Story:** As a student, I want to see how many grade points each category still offers, so that I know where effort matters.

#### Acceptance Criteria

1. THE System SHALL compute, per category with weight > 0: completedWeight, Remaining_Weight, earned, Completed_Average, Points_Lost, Leverage, and whether it is a Weak_Category.
2. THE System SHALL use the same normalized weights and Item_Weight as `calcGrades` (no duplicated weighting logic).
3. THE System SHALL omit zero-weight categories.
4. WHEN all category weights are zero, THE System SHALL return an empty breakdown and no offsets.
5. THE System SHALL treat extra credit (score > max) as-is and SHALL never report negative Points_Lost.
6. THE System SHALL sort categories by Leverage, highest first.

### Requirement 2: Offset statements

**User Story:** As a student with a weak category, I want concrete trade-offs, so that I know how much better I must do elsewhere.

#### Acceptance Criteria

1. FOR each Weak_Category W and each other category S with Remaining_Weight > 0, WHEN W has Points_Lost > 0, THE System SHALL produce a "recover" statement with extraPercent = Points_Lost(W) / Remaining_Weight(S) × 100.
2. THE System SHALL omit a recover statement whose extraPercent exceeds 100.
3. WHEN W also has Remaining_Weight > 0, THE System SHALL produce a "trade" statement: each extra 5% on S offsets 5 × Remaining_Weight(S) / Remaining_Weight(W) percent lost on W.
4. WHEN no category is weak, THE System SHALL produce no offset statements.

### Requirement 3: Strategy panel

**User Story:** As a student, I want the strategy shown clearly in the app.

#### Acceptance Criteria

1. THE System SHALL show a table of categories (name, points left, average so far, payoff per +10%) in Leverage order.
2. THE System SHALL mark weak categories with a visible "Weak" text tag, not colour alone.
3. THE System SHALL list offset statements as plain sentences with numbers rounded to 1 decimal place at display time.
4. WHEN no category is weak, THE System SHALL show "The reaper sees no weakness… yet."
5. WHEN there are no weighted categories, THE System SHALL prompt the student to add some.
