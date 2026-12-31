# 💀 Deadline Reaper

[![CI](https://github.com/preksha2166/Deadline-Reaper/actions/workflows/ci.yml/badge.svg)](https://github.com/preksha2166/Deadline-Reaper/actions/workflows/ci.yml)

**Escape the Reaper.** A Halloween-themed grade-rescue planner for university students.

**▶ Live demo: [deadline-reaper.vercel.app](https://deadline-reaper.vercel.app/)** (click **Load sample course** to see every feature at once)

Tell it how your course is graded, what you've scored so far, and the grade you want. Deadline Reaper works out exactly what you still need, whether the target is still possible, and where extra effort pays off most.

> _Screenshot: add `docs/screenshot.png` here._

## Features

- **Course setup:** grading categories with weights (warns if they don't total 100%), completed items with scores, and remaining items with due dates.
- **Rescue math:** current grade, best possible grade, required average on remaining work, the required score per item, and a verdict: ✅ **Safe**, ⚠️ **At Risk** or 💀 **Doomed**.
- **What-if simulator:** type hypothetical scores and watch the projected grade and verdict change live.
- **Strategy view:** which categories return the most grade points per +10% effort, plus concrete trade-offs such as _"An extra 14.0% on your remaining Final work makes up for the 3.5 grade points lost on Quizzes."_
- **Practice plan:** for weak categories, a gradual daily checklist (15 → 45 min, ending with a light rest day) leading up to each deadline.
- **Reaper clock:** live countdowns to every deadline, labelled Calm / Near / Imminent / Overdue.
- **The reaper approaches:** a reaper walks toward you as deadlines close in and your verdict worsens.

All math is deterministic and explainable: no AI predictions, no accounts, no backend. Your data stays in your browser's `localStorage`.

## Accessibility

- Numbers are never shown by colour alone. Every verdict and urgency has a text label and an icon.
- All inputs are labelled, focus outlines are visible, and everything works with the keyboard.
- The theme colours meet WCAG AA contrast (4.5:1 or better for text).
- Animations turn off under `prefers-reduced-motion`.

## Run it

```bash
npm install
npm run dev     # local dev server
npm run test    # Vitest, single run
npm run build   # type-check + production build
npm run lint    # tsc --noEmit
```

Deploys as a static site. On Vercel, the Vite preset needs no extra config.

## Project layout

```
src/
  lib/          pure, unit-tested logic (no React)
    grades.ts        weighted grade, required scores, verdict
    whatIf.ts        hypothetical scores → projected course
    strategy.ts      leverage + offset statements
    practicePlan.ts  daily practice ramp
    reaperClock.ts   countdowns, urgency, reaper distance
    dates.ts         local-calendar date helpers
    storage.ts       localStorage load/save with validation
  hooks/        useCourses (state + persistence), useNow (clock)
  components/   one folder per component, with CSS module + tests
  styles/       theme.css (Halloween palette as CSS variables)
```

## How Kiro was used

Deadline Reaper was built spec-first with [Kiro](https://kiro.dev):

- **Steering docs** (`.kiro/steering/`): `product.md` (what and why), `tech.md` (stack and rules such as "all grade math in pure, tested functions") and `structure.md` (file layout). Every spec and task follows them.
- **Specs** (`.kiro/specs/`): each feature has `requirements.md` (EARS-style acceptance criteria), `design.md` and `tasks.md`:
  1. `core-grade-calculator`: scaffolding, grade math, storage, UI, theme
  2. `what-if-simulator`: hypothetical scores and live projection
  3. `strategy-view`: leverage table and offset statements
  4. `practice-plan`: deterministic daily practice ramp
  5. `reaper-clock`: countdowns and the approaching reaper
  6. `sample-course`: one-click demo course
- **Agent hook** (`.kiro/hooks/lib-test-on-save.json`): re-runs the `src/lib` unit tests every time a file in `src/lib/` is saved, so the math never silently breaks.

## License

MIT. See [LICENSE](LICENSE).
