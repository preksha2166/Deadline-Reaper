import { type Course } from '../types';
import { dayOf, addDays, formatDay } from './dates';

/**
 * Builds the Deadline Reaper sample course from product.md: a student aiming
 * for an A (94%) with weak quizzes but strong projects. Due dates are relative
 * to `today` so the reaper clock always shows live, varied countdowns.
 *
 * @param today  - The reference date used to compute relative due dates.
 * @param makeId - A factory that returns a unique string ID each time it is called.
 */
export function buildSampleCourse(today: Date, makeId: () => string): Course {
  const base = dayOf(today);
  const due = (days: number) => formatDay(addDays(base, days));

  return {
    id: makeId(),
    name: 'Sample: Software Engineering',
    targetGrade: 94,
    categories: [
      {
        id: makeId(),
        name: 'Quizzes',
        weight: 20,
        items: [
          { id: makeId(), name: 'Quiz 1', score: 6, max: 10 },
          { id: makeId(), name: 'Quiz 2', score: 7, max: 10 },
          { id: makeId(), name: 'Quiz 3', dueDate: due(2), max: 10 },
          { id: makeId(), name: 'Quiz 4', dueDate: due(9), max: 10 },
        ],
      },
      {
        id: makeId(),
        name: 'Projects',
        weight: 40,
        items: [
          { id: makeId(), name: 'Project 1', score: 97, max: 100 },
          { id: makeId(), name: 'Project 2', dueDate: due(6), max: 100 },
        ],
      },
      {
        id: makeId(),
        name: 'Presentation',
        weight: 15,
        items: [{ id: makeId(), name: 'Team talk', dueDate: due(12) }],
      },
      {
        id: makeId(),
        name: 'Final',
        weight: 25,
        items: [{ id: makeId(), name: 'Final exam', dueDate: due(18) }],
      },
    ],
  };
}
