# Requirements Document

## Introduction

A first-time visitor (or a hackathon judge) sees an empty app. The sample course adds a one-click "Load sample course" button that creates the example course from product.md, so every feature (verdict, what-if, strategy, practice plan, reaper clock, reaper track) is visible immediately.

## Glossary

- **Sample_Course**: the product.md example course, a master's student aiming for an A (94%) with weak quizzes but strong projects.

## Requirements

### Requirement 1: Build the sample course

**User Story:** As a first-time user, I want realistic example data, so that I can see what the app does before entering my own.

#### Acceptance Criteria

1. THE System SHALL build a Sample_Course named "Sample: Software Engineering" with targetGrade 94 and these categories:
   - Quizzes 20%: Quiz 1 completed 6/10, Quiz 2 completed 7/10, Quiz 3 remaining (max 10), Quiz 4 remaining (max 10)
   - Projects 40%: Project 1 completed 97/100, Project 2 remaining (max 100)
   - Presentation 15%: Team talk remaining
   - Final 25%: Final exam remaining
2. Remaining due dates SHALL be relative to today so countdowns are always live: Quiz 3 +2 days, Project 2 +6, Quiz 4 +9, Team talk +12, Final exam +18. They SHALL be formatted as local `YYYY-MM-DD`.
3. THE builder SHALL be a pure function in `src/lib/` that takes `today: Date` and an id generator, with no React imports.
4. THE resulting course SHALL have verdict At Risk and exactly one Weak_Category (Quizzes).

### Requirement 2: Load it from the UI

**User Story:** As a first-time user, I want one button to load the example.

#### Acceptance Criteria

1. WHEN the course list is empty, THE System SHALL show a "Load sample course" button in CourseList.
2. WHEN the student clicks it, THE System SHALL add the Sample_Course, save it to localStorage, and select it.
3. WHEN at least one course exists, THE System SHALL hide the button.
