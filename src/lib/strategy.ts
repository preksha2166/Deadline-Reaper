import type { CategoryStrategy, Course, OffsetStatement, StrategyResult } from '../types';
import { buildItemEntries } from './grades';

/** Extra % used for the "each extra 5% on X offsets Y% on Z" statements. */
export const TRADE_STEP = 5;

/**
 * Per-category breakdown. Zero-weight categories are left out because they
 * cannot affect the final grade.
 */
export function categoryBreakdown(course: Course): CategoryStrategy[] {
  const entries = buildItemEntries(course);
  if (entries === null) return [];

  const result: CategoryStrategy[] = [];
  for (const cat of course.categories) {
    const catEntries = entries.filter(e => e.categoryId === cat.id);
    if (catEntries.length === 0) continue;

    let completedWeight = 0;
    let remainingWeight = 0;
    let earned = 0;
    for (const e of catEntries) {
      if (e.isCompleted) {
        completedWeight += e.itemWeight;
        earned += e.max > 0 ? e.itemWeight * (e.score / e.max) : 0;
      } else {
        remainingWeight += e.itemWeight;
      }
    }

    const completedAverage = completedWeight > 0 ? (earned / completedWeight) * 100 : null;
    result.push({
      categoryId: cat.id,
      name: cat.name,
      completedWeight,
      remainingWeight,
      earned,
      completedAverage,
      pointsLost: Math.max(0, completedWeight - earned),
      leverage: remainingWeight / 100,
      isWeak: completedAverage !== null && completedAverage < course.targetGrade,
    });
  }
  return result;
}

/** Ids of categories whose completed average is below the course target. */
export function weakCategoryIds(course: Course): Set<string> {
  return new Set(categoryBreakdown(course).filter(c => c.isWeak).map(c => c.categoryId));
}

export function analyzeStrategy(course: Course): StrategyResult {
  // Highest leverage first, so the most effective offsets are listed first too.
  const sorted = categoryBreakdown(course).sort((a, b) => b.leverage - a.leverage);
  const offsets: OffsetStatement[] = [];

  for (const weak of sorted.filter(c => c.isWeak)) {
    for (const strong of sorted) {
      if (strong.categoryId === weak.categoryId || strong.remainingWeight <= 0) continue;

      if (weak.pointsLost > 0) {
        const extraPercent = (weak.pointsLost / strong.remainingWeight) * 100;
        if (extraPercent <= 100) {
          offsets.push({
            kind: 'recover',
            strongCategoryId: strong.categoryId,
            strongName: strong.name,
            weakCategoryId: weak.categoryId,
            weakName: weak.name,
            pointsLost: weak.pointsLost,
            extraPercent,
          });
        }
      }

      if (weak.remainingWeight > 0) {
        offsets.push({
          kind: 'trade',
          strongCategoryId: strong.categoryId,
          strongName: strong.name,
          weakCategoryId: weak.categoryId,
          weakName: weak.name,
          extraPercent: TRADE_STEP,
          offsetPercent: (TRADE_STEP * strong.remainingWeight) / weak.remainingWeight,
        });
      }
    }
  }

  return { categories: sorted, offsets };
}
