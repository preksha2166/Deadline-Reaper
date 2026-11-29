export interface CompletedItem {
  id: string;
  name: string;
  score: number;      // >= 0
  max: number;        // >= 0
}

export interface RemainingItem {
  id: string;
  name: string;
  dueDate: string;    // ISO 8601
  max?: number;       // defaults to 100 when absent
}

export type Item = CompletedItem | RemainingItem;

export interface Category {
  id: string;
  name: string;
  weight: number;     // 0-100 (percentage points)
  items: Item[];
}

export interface Course {
  id: string;
  name: string;
  targetGrade: number;  // 0.0-100.0, 1 dp
  categories: Category[];
}

export type Verdict = 'Safe' | 'AtRisk' | 'Doomed';

export interface PerItemRequired {
  itemId: string;
  required: number;   // score needed out of item max, clamped >= 0
}

export interface GradeResult {
  earnedPoints: number;
  completedWeight: number;
  remainingWeight: number;
  currentGrade: number | null;   // null when completedWeight === 0
  maxAchievable: number;
  requiredAverage: number | null; // null when remainingWeight === 0
  verdict: Verdict;
  perItemRequired: PerItemRequired[];
}

export function isCompletedItem(item: Item): item is CompletedItem {
  return 'score' in item && 'max' in item;
}

export function isRemainingItem(item: Item): item is RemainingItem {
  return 'dueDate' in item;
}

// ---- Strategy view ----

export interface CategoryStrategy {
  categoryId: string;
  name: string;
  completedWeight: number;         // grade points already decided (0-100)
  remainingWeight: number;         // grade points still up for grabs (0-100)
  earned: number;                  // grade points earned so far
  completedAverage: number | null; // % on completed work, null if nothing graded
  pointsLost: number;              // completedWeight - earned, never below 0
  leverage: number;                // grade points gained per +1% on remaining work
  isWeak: boolean;                 // completedAverage below the target grade
}

export type OffsetStatement =
  | {
      kind: 'recover';
      strongCategoryId: string;
      strongName: string;
      weakCategoryId: string;
      weakName: string;
      pointsLost: number;   // grade points lost on the weak category
      extraPercent: number; // extra % needed on the strong category's remaining work (<= 100)
    }
  | {
      kind: 'trade';
      strongCategoryId: string;
      strongName: string;
      weakCategoryId: string;
      weakName: string;
      extraPercent: number;  // always TRADE_STEP (5)
      offsetPercent: number; // % on the weak category's remaining work it offsets
    };

export interface StrategyResult {
  categories: CategoryStrategy[]; // sorted by leverage, highest first
  offsets: OffsetStatement[];
}

// ---- Practice plan ----

export type PracticeStage = 'review' | 'practice' | 'mock' | 'rest';

export interface PracticeStep {
  date: string; // YYYY-MM-DD (local calendar date)
  stage: PracticeStage;
  label: string;
  minutes: number;
}

export interface PracticeItemPlan {
  itemId: string;
  itemName: string;
  categoryName: string;
  dueDate: string;
  steps: PracticeStep[];
}

export interface SkippedPracticeItem {
  itemId: string;
  itemName: string;
  reason: 'overdue' | 'due-today' | 'invalid-date';
}

export interface PracticePlan {
  items: PracticeItemPlan[];
  skipped: SkippedPracticeItem[];
}

// ---- Reaper clock ----

export type Urgency = 'Calm' | 'Near' | 'Imminent' | 'Overdue';

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  totalMs: number; // negative when overdue
  urgency: Urgency;
}

export interface UpcomingDeadline {
  itemId: string;
  itemName: string;
  categoryName: string;
  dueDate: string;
  countdown: Countdown;
}
