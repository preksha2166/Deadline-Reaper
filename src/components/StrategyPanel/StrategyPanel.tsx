import type { Course, OffsetStatement } from '../../types';
import { analyzeStrategy } from '../../lib/strategy';
import styles from './StrategyPanel.module.css';

interface Props {
  course: Course;
}

function r1(n: number): string {
  return n.toFixed(1);
}

function describeOffset(o: OffsetStatement): string {
  if (o.kind === 'recover') {
    return `An extra ${r1(o.extraPercent)}% on your remaining ${o.strongName} work makes up for the ${r1(o.pointsLost)} grade points lost on ${o.weakName}.`;
  }
  return `Each extra ${o.extraPercent}% on ${o.strongName} offsets ${r1(o.offsetPercent)}% lost on the rest of ${o.weakName}.`;
}

export default function StrategyPanel({ course }: Props) {
  const { categories, offsets } = analyzeStrategy(course);
  const hasWeak = categories.some(c => c.isWeak);

  return (
    <section className={styles.panel} aria-labelledby="strategy-heading">
      <h3 id="strategy-heading" className={styles.title}>Strategy: where effort pays most</h3>

      {categories.length === 0 ? (
        <p className={styles.empty}>Add weighted categories to see a strategy.</p>
      ) : (
        <table className={styles.table}>
          <caption className="sr-only">Grade points available per category, sorted by leverage</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Points left</th>
              <th scope="col">Average so far</th>
              <th scope="col">Payoff per +10%</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.categoryId} className={c.isWeak ? styles.weakRow : undefined}>
                <th scope="row" className={styles.catName}>
                  {c.name}
                  {c.isWeak && <span className={styles.weakTag}>Weak</span>}
                </th>
                <td>{r1(c.remainingWeight)}</td>
                <td>{c.completedAverage === null ? <span className={styles.muted}>Not graded</span> : `${r1(c.completedAverage)}%`}</td>
                <td>
                  {c.remainingWeight > 0
                    ? `+${r1(c.leverage * 10)} pts`
                    : <span className={styles.muted}>Locked in</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {categories.length > 0 && (
        !hasWeak ? (
          <p className={styles.empty}>The reaper sees no weakness… yet.</p>
        ) : offsets.length === 0 ? (
          <p className={styles.empty}>No remaining work can make up for the weak categories. Focus on what is left.</p>
        ) : (
          <>
            <h4 className={styles.subtitle}>Making up for weak spots</h4>
            <ul className={styles.offsets}>
              {offsets.map(o => (
                <li key={`${o.kind}-${o.strongCategoryId}-${o.weakCategoryId}`}>{describeOffset(o)}</li>
              ))}
            </ul>
          </>
        )
      )}
    </section>
  );
}
