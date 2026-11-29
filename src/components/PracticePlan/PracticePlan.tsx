import { useState } from 'react';
import type { Course, SkippedPracticeItem } from '../../types';
import { buildPracticePlan } from '../../lib/practicePlan';
import { parseLocalDay } from '../../lib/dates';
import styles from './PracticePlan.module.css';

interface Props {
  course: Course;
  now: Date;
}

const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function prettyDate(iso: string): string {
  const d = parseLocalDay(iso);
  return d ? dayFormat.format(new Date(d.y, d.m, d.d)) : iso;
}

const SKIP_TEXT: Record<SkippedPracticeItem['reason'], string> = {
  overdue: 'is overdue',
  'due-today': 'is due today. Light review only',
  'invalid-date': 'has a due date that could not be read',
};

export default function PracticePlan({ course, now }: Props) {
  const plan = buildPracticePlan(course, now);
  // Ticks are UI-only for now and are not saved.
  const [done, setDone] = useState<Set<string>>(new Set());

  function toggle(key: string) {
    const next = new Set(done);
    if (next.has(key)) next.delete(key); else next.add(key);
    setDone(next);
  }

  return (
    <section className={styles.panel} aria-labelledby="practice-heading">
      <h3 id="practice-heading" className={styles.title}>Practice plan</h3>

      {plan.items.length === 0 && plan.skipped.length === 0 && (
        <p className={styles.empty}>No practice needed. The reaper is bored.</p>
      )}

      {plan.items.map((item, idx) => {
        const totalMinutes = item.steps.reduce((s, st) => s + st.minutes, 0);
        return (
          <details key={item.itemId} className={styles.item} open={idx === 0}>
            <summary className={styles.summary}>
              <span className={styles.itemName}>{item.itemName}</span>
              <span className={styles.meta}>
                {item.categoryName} · due {prettyDate(item.dueDate)} · {item.steps.length} day{item.steps.length === 1 ? '' : 's'}, {totalMinutes} min total
              </span>
            </summary>
            <ol className={styles.steps}>
              {item.steps.map(step => {
                const key = `${item.itemId}:${step.date}`;
                const id = `practice-${key}`;
                return (
                  <li key={key} className={styles.step}>
                    <input id={id} type="checkbox" checked={done.has(key)} onChange={() => toggle(key)} />
                    <label htmlFor={id} className={styles.stepLabel}>
                      <span className={styles.date}>{prettyDate(step.date)}</span>
                      <span className={styles.what}>{step.label}</span>
                      <span className={styles.minutes}>{step.minutes} min</span>
                    </label>
                  </li>
                );
              })}
            </ol>
          </details>
        );
      })}

      {plan.skipped.length > 0 && (
        <ul className={styles.skipped}>
          {plan.skipped.map(s => (
            <li key={s.itemId}>{s.itemName} {SKIP_TEXT[s.reason]}.</li>
          ))}
        </ul>
      )}
    </section>
  );
}
