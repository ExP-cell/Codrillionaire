import { Question } from '../types/game';
import { DEFAULT_QUESTIONS } from '../data/defaultQuestions';

// GMT+8 offset in milliseconds
const GMT8_OFFSET_MS = 8 * 60 * 60 * 1000;

/**
 * Returns the current date string in YYYY-MM-DD format in GMT+8 timezone.
 * This is used as the seed for daily question selection.
 */
export function getGMT8DateString(): string {
  const now = new Date();
  const gmt8Time = new Date(now.getTime() + GMT8_OFFSET_MS);
  const year = gmt8Time.getUTCFullYear();
  const month = String(gmt8Time.getUTCMonth() + 1).padStart(2, '0');
  const day = String(gmt8Time.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the number of milliseconds until the next GMT+8 midnight (00:00 GMT+8).
 */
export function getMsUntilNextGMT8Midnight(): number {
  const now = new Date();
  const gmt8Now = new Date(now.getTime() + GMT8_OFFSET_MS);

  // Build next midnight in GMT+8: same date but advance to next day, 00:00:00 UTC offset
  const nextMidnightGMT8 = new Date(Date.UTC(
    gmt8Now.getUTCFullYear(),
    gmt8Now.getUTCMonth(),
    gmt8Now.getUTCDate() + 1, // next day
    0, 0, 0, 0
  ) - GMT8_OFFSET_MS);

  return nextMidnightGMT8.getTime() - now.getTime();
}

/**
 * Formats a millisecond duration into HH:MM:SS string.
 */
export function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

/**
 * Simple deterministic pseudo-random number generator seeded with a string.
 * Uses a hash of the seed string.
 */
function seededRandom(seed: string): () => number {
  // Simple djb2-like hash
  let hash = 5381;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash) + seed.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit int
  }

  // LCG parameters (Numerical Recipes)
  let state = Math.abs(hash);
  return () => {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return (state >>> 0) / 0xffffffff;
  };
}

/**
 * Shuffles an array in-place using Fisher-Yates with a seeded random function.
 */
function seededShuffle<T>(arr: T[], rand: () => number): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const DAILY_QUESTION_COUNT = 8;

// Map 8 daily prize slots to difficulty tiers (1–15) so every question in the bank is eligible
const SLOT_TIER_GROUPS: number[][] = [
  [1, 2],
  [3, 4],
  [5, 6],
  [7, 8],
  [9, 10],
  [11, 12],
  [13, 14],
  [15],
];

/**
 * Selects 8 daily questions seeded by the current GMT+8 date.
 * - Maps each of the 8 daily slots to progressive difficulty tiers (1–15).
 * - Falls back to unused questions if a tier group is empty.
 * - Deterministic for the same GMT+8 date.
 */
export function getDailyQuestions(allQuestions: Question[] = DEFAULT_QUESTIONS): Question[] {
  const dateKey = getGMT8DateString();
  const rand = seededRandom(dateKey);

  // Group questions by tier
  const byTier: Record<number, Question[]> = {};
  for (const q of allQuestions) {
    if (!byTier[q.tier]) byTier[q.tier] = [];
    byTier[q.tier].push(q);
  }

  const selected: Question[] = [];
  const usedIds = new Set<string>();

  for (const tierGroup of SLOT_TIER_GROUPS) {
    const pool = tierGroup.flatMap((t) => byTier[t] || []).filter((q) => !usedIds.has(q.id));
    if (pool.length > 0) {
      const pick = seededShuffle(pool, rand)[0];
      selected.push(pick);
      usedIds.add(pick.id);
    }
  }

  // Fill any remaining slots if some tier groups had no questions
  if (selected.length < DAILY_QUESTION_COUNT) {
    const remaining = seededShuffle(
      allQuestions.filter((q) => !usedIds.has(q.id)),
      rand
    );
    while (selected.length < DAILY_QUESTION_COUNT && remaining.length > 0) {
      selected.push(remaining.shift()!);
    }
  }

  // Sort selected by tier so difficulty progresses naturally from slot 1 to 8
  return selected.slice(0, DAILY_QUESTION_COUNT).sort((a, b) => a.tier - b.tier);
}

/**
 * Returns the localStorage key for today's daily progress (GMT+8 date).
 */
export function getDailyProgressKey(): string {
  return `codrillion_daily_${getGMT8DateString()}`;
}

export interface DailyProgress {
  completedQuestionIds: string[];
  currentIndex: number;
  isComplete: boolean;
  won: boolean;
}

export function loadDailyProgress(): DailyProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(getDailyProgressKey());
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export function saveDailyProgress(progress: DailyProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getDailyProgressKey(), JSON.stringify(progress));
  } catch {}
}
