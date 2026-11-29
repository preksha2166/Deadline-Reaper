import type { CSSProperties } from 'react';
import { REAPER_MAX_DISTANCE } from '../../lib/reaperClock';
import styles from './ReaperTrack.module.css';

interface Props {
  distance: number; // 0 (at the door) … 4 (far away)
}

const MESSAGES = [
  'The reaper is at your door!',
  'The reaper is at the gate.',
  'The reaper is approaching.',
  'The reaper stirs in the distance…',
  'The reaper is far away. For now.',
];

function ReaperFigure() {
  return (
    <svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true" focusable="false">
      {/* scythe */}
      <path d="M33 4 L33 46" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" />
      <path d="M33 5 C24 2 14 6 10 13 C17 9 25 8 33 10 Z" fill="var(--color-text)" />
      {/* robe */}
      <path d="M8 46 C8 30 10 20 20 14 C30 20 31 30 31 46 Z" fill="hsl(272, 40%, 6%)" stroke="var(--color-border)" />
      {/* hood */}
      <path d="M12 24 C12 14 16 9 20 9 C25 9 28 14 28 24 Z" fill="hsl(272, 40%, 6%)" stroke="var(--color-border)" />
      {/* eyes */}
      <circle cx="17.5" cy="19" r="1.4" fill="var(--color-accent)" />
      <circle cx="22.5" cy="19" r="1.4" fill="var(--color-accent)" />
    </svg>
  );
}

export default function ReaperTrack({ distance }: Props) {
  const d = Math.min(REAPER_MAX_DISTANCE, Math.max(0, Math.round(distance)));
  const position: CSSProperties = { ['--slot' as string]: d };
  const steps = d === 1 ? 'step' : 'steps';

  return (
    <section className={`${styles.wrap} ${d <= 1 ? styles.danger : ''}`} aria-labelledby="reaper-track-heading">
      <h3 id="reaper-track-heading" className="sr-only">Reaper distance</h3>
      <div className={styles.track} role="img" aria-label={`The reaper is ${d} ${steps} away (out of ${REAPER_MAX_DISTANCE}).`}>
        <span className={styles.student} aria-hidden="true">{'\u{1F393}'}</span>
        <div className={styles.lane}>
          {Array.from({ length: REAPER_MAX_DISTANCE + 1 }, (_, i) => (
            <span key={i} className={styles.slot} />
          ))}
          <span className={styles.reaper} style={position}>
            <ReaperFigure />
          </span>
        </div>
      </div>
      <p className={styles.message} aria-live="polite">{MESSAGES[d]}</p>
    </section>
  );
}
