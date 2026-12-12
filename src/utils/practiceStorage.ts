import { isSupportedLanguage } from '../languages/registry';
import {
  PracticeAttemptRecord,
  PracticeMode,
  PracticeSummaryStats,
  PracticeTopicStat,
  ProgrammingLanguage,
} from '../types/bugbook';

const PRACTICE_HISTORY_KEY = 'bugbook_practice_history_v1';

const VALID_MODES: PracticeMode[] = ['recommended', 'topic', 'mixed', 'revision'];

export function isValidPracticeAttempt(item: unknown): item is PracticeAttemptRecord {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.sessionId === 'string' &&
    obj.sessionId.trim().length > 0 &&
    typeof obj.questionId === 'string' &&
    obj.questionId.trim().length > 0 &&
    isSupportedLanguage(obj.language) &&
    typeof obj.topic === 'string' &&
    obj.topic.trim().length > 0 &&
    VALID_MODES.includes(obj.mode as PracticeMode) &&
    typeof obj.isCorrect === 'boolean' &&
    typeof obj.attemptedAt === 'string' &&
    !Number.isNaN(Date.parse(obj.attemptedAt))
  );
}

export function loadPracticeHistory(): PracticeAttemptRecord[] {
  try {
    const raw = localStorage.getItem(PRACTICE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidPracticeAttempt);
  } catch {
    return [];
  }
}

export function savePracticeHistory(records: PracticeAttemptRecord[]): boolean {
  try {
    localStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function clearPracticeHistory(): void {
  try {
    localStorage.removeItem(PRACTICE_HISTORY_KEY);
  } catch {
    // Ignore safely
  }
}

/**
 * Adds or updates a single attempt per (sessionId, questionId) so retries or
 * accidental double-clicks do not create duplicate history entries.
 */
export function upsertPracticeAttempt(
  current: PracticeAttemptRecord[],
  attempt: PracticeAttemptRecord
): PracticeAttemptRecord[] {
  const existingIdx = current.findIndex(
    (r) =>
      r.sessionId === attempt.sessionId &&
      r.questionId === attempt.questionId
  );

  if (existingIdx >= 0) {
    const copy = [...current];
    copy[existingIdx] = attempt;
    return copy;
  }

  return [attempt, ...current].slice(0, 500);
}

export function computePracticeStats(
  history: PracticeAttemptRecord[]
): PracticeSummaryStats {
  const totalAttempted = history.length;
  const correctCount = history.filter((h) => h.isCorrect).length;
  const incorrectCount = totalAttempted - correctCount;
  const accuracyPercent =
    totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

  const topicMap = new Map<string, { language: ProgrammingLanguage; topic: string; attempted: number; correct: number }>();

  for (const record of history) {
    const key = `${record.language}::${record.topic}`;
    const existing = topicMap.get(key);
    if (existing) {
      existing.attempted += 1;
      if (record.isCorrect) existing.correct += 1;
    } else {
      topicMap.set(key, {
        language: record.language,
        topic: record.topic,
        attempted: 1,
        correct: record.isCorrect ? 1 : 0,
      });
    }
  }

  const topicStats: PracticeTopicStat[] = Array.from(topicMap.values())
    .map((t) => ({
      ...t,
      accuracyPercent: Math.round((t.correct / t.attempted) * 100),
    }))
    .sort((a, b) => b.attempted - a.attempted);

  return {
    totalAttempted,
    correctCount,
    incorrectCount,
    accuracyPercent,
    topicStats,
  };
}
