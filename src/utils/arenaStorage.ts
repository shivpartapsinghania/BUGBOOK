import { isSupportedLanguage } from '../languages/registry';
import {
  ArenaAttemptRecord,
  ArenaSummaryStats,
  ArenaTopicStat,
  ChallengeDifficulty,
  ProgrammingLanguage,
} from '../types/bugbook';

const ARENA_HISTORY_KEY = 'bugbook_arena_history_v1';

const VALID_DIFFICULTIES: ChallengeDifficulty[] = ['Easy', 'Medium', 'Hard'];

export function isValidArenaAttempt(item: unknown): item is ArenaAttemptRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.challengeId === 'string' &&
    obj.challengeId.trim().length > 0 &&
    isSupportedLanguage(obj.language) &&
    typeof obj.topic === 'string' &&
    obj.topic.trim().length > 0 &&
    VALID_DIFFICULTIES.includes(obj.difficulty as ChallengeDifficulty) &&
    typeof obj.solved === 'boolean' &&
    typeof obj.hintsUsed === 'number' &&
    Number.isFinite(obj.hintsUsed) &&
    obj.hintsUsed >= 0 &&
    typeof obj.submittedCode === 'string' &&
    typeof obj.attemptedAt === 'string' &&
    !Number.isNaN(Date.parse(obj.attemptedAt))
  );
}

export function loadArenaHistory(): ArenaAttemptRecord[] {
  try {
    const raw = localStorage.getItem(ARENA_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidArenaAttempt);
  } catch {
    return [];
  }
}

export function saveArenaHistory(records: ArenaAttemptRecord[]): boolean {
  try {
    localStorage.setItem(ARENA_HISTORY_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function clearArenaHistory(): void {
  try {
    localStorage.removeItem(ARENA_HISTORY_KEY);
  } catch {
    // Ignore safely
  }
}

/**
 * Records an arena submission while avoiding duplicate back-to-back identical entries
 * on the same challenge.
 */
export function appendArenaAttempt(
  current: ArenaAttemptRecord[],
  attempt: ArenaAttemptRecord
): ArenaAttemptRecord[] {
  const latest = current[0];
  if (
    latest &&
    latest.challengeId === attempt.challengeId &&
    latest.submittedCode.trim() === attempt.submittedCode.trim() &&
    latest.solved === attempt.solved
  ) {
    const copy = [...current];
    copy[0] = {
      ...latest,
      hintsUsed: Math.max(latest.hintsUsed, attempt.hintsUsed),
      attemptedAt: attempt.attemptedAt,
    };
    return copy;
  }

  return [attempt, ...current].slice(0, 500);
}

export function computeArenaStats(
  history: ArenaAttemptRecord[]
): ArenaSummaryStats {
  const totalAttempts = history.length;
  const solvedAttempts = history.filter((h) => h.solved).length;
  const completedChallengeIds = Array.from(
    new Set(history.filter((h) => h.solved).map((h) => h.challengeId))
  );
  const attemptedChallengeIds = new Set(history.map((h) => h.challengeId));
  const successRatePercent =
    totalAttempts > 0 ? Math.round((solvedAttempts / totalAttempts) * 100) : 0;

  // Count max hints used per challenge so re-submitting doesn't artificially multiply hint counts
  const hintsByChallenge = new Map<string, number>();
  for (const record of history) {
    const prev = hintsByChallenge.get(record.challengeId) ?? 0;
    if (record.hintsUsed > prev) {
      hintsByChallenge.set(record.challengeId, record.hintsUsed);
    }
  }
  const totalHintsUsed = Array.from(hintsByChallenge.values()).reduce(
    (sum, n) => sum + n,
    0
  );

  const topicMap = new Map<
    string,
    {
      language: ProgrammingLanguage;
      topic: string;
      attempted: number;
      solved: number;
      hintsUsedByChallenge: Map<string, number>;
    }
  >();

  for (const record of history) {
    const key = `${record.language}::${record.topic}`;
    const existing = topicMap.get(key);
    if (existing) {
      existing.attempted += 1;
      if (record.solved) existing.solved += 1;
      const prevHint = existing.hintsUsedByChallenge.get(record.challengeId) ?? 0;
      if (record.hintsUsed > prevHint) {
        existing.hintsUsedByChallenge.set(record.challengeId, record.hintsUsed);
      }
    } else {
      const hintsMap = new Map<string, number>();
      hintsMap.set(record.challengeId, record.hintsUsed);
      topicMap.set(key, {
        language: record.language,
        topic: record.topic,
        attempted: 1,
        solved: record.solved ? 1 : 0,
        hintsUsedByChallenge: hintsMap,
      });
    }
  }

  const topicStats: ArenaTopicStat[] = Array.from(topicMap.values())
    .map((item) => ({
      language: item.language,
      topic: item.topic,
      attempted: item.attempted,
      solved: item.solved,
      successRatePercent: Math.round((item.solved / item.attempted) * 100),
      hintsUsed: Array.from(item.hintsUsedByChallenge.values()).reduce(
        (s, n) => s + n,
        0
      ),
    }))
    .sort((a, b) => b.attempted - a.attempted);

  return {
    totalAttempts,
    uniqueChallengesAttempted: attemptedChallengeIds.size,
    challengesCompleted: completedChallengeIds.length,
    completedChallengeIds,
    successRatePercent,
    totalHintsUsed,
    topicStats,
  };
}
