import type { Countdown, Course, Urgency } from '../../types';
import { upcomingDeadlines } from '../../lib/reaperClock';
import { parseLocalDay } from '../../lib/dates';
import styles from './ReaperClock.module.css';

interface Props {
  course: Course;
  now: Date;
}

const URGENCY_ICON: Record<Urgency, string> = {
  Calm: '\u{1F319}',     // crescent moon
  Near: '⏳',        // hourglass
  Imminent: '\u{1F525}', // fire
  Overdue: '\u{1F480}',  // skull
};

const URGENCY_CLASS: Record<Urgency, string> = {
  Calm: styles.calm,
  Near: styles.near,
  Imminent: styles.imminent,
  Overdue: styles.overdue,
};

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export function formatCountdown(cd: Countdown): string {
  if (cd.urgency === 'Overdue') return 'Overdue';
  if (cd.days > 0) return `${cd.days}d ${cd.hours}h ${cd.minutes}m`;
  if (cd.hours > 0) return `${cd.hours}h ${cd.minutes}m`;
  return `${cd.minutes}m`;
}

function prettyDate(iso: string): string {
  const d = parseLocalDay(iso);
  return d ? dateFormat.format(new Date(d.y, d.m, d.d)) : iso;
}

export default function ReaperClock({ course, now }: Props) {
  const deadlines = upcomingDeadlines(course, now);

  return (
    <section className={styles.panel} aria-labelledby="clock-heading">
      <h3 id="clock-heading" className={styles.title}>Reaper clock</h3>
      {deadlines.length === 0 ? (
        <p className={styles.empty}>No deadlines left. The reaper has nothing to count.</p>
      ) : (
        <ul className={styles.list}>
          {deadlines.map(d => (
            <li key={d.itemId} className={`${styles.row} ${URGENCY_CLASS[d.countdown.urgency]}`}>
              <span className={styles.icon} aria-hidden="true">{URGENCY_ICON[d.countdown.urgency]}</span>
              <span className={styles.name}>
                {d.itemName}
                <span className={styles.meta}>
                  {d.categoryName} · <time dateTime={d.dueDate}>{prettyDate(d.dueDate)}</time>
                </span>
              </span>
              <span className={styles.right}>
                <span className={styles.time}>{formatCountdown(d.countdown)}</span>
                <span className={styles.urgency}>{d.countdown.urgency}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
