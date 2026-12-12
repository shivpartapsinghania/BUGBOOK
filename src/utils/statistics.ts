import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  ArenaAttemptRecord,
  DebuggingNote,
  JournalEntry,
  LearningMemoryState,
  PracticeAttemptRecord,
  ProgrammingLanguage,
} from '../types/bugbook';

export interface LanguageStat {
  language: ProgrammingLanguage;
  count: number;
  solved: number;
}

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  count: number;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

export interface JournalStatistics {
  totalErrors: number;
  solvedErrors: number;
  unsolvedErrors: number;
  solveRatePercent: number;
  currentStreakDays: number;
  mostUsedLanguage: string;
  mostCommonCategory: string;
  languageDistribution: LanguageStat[];
  weeklyActivity: DailyActivityPoint[];
  categoryBreakdown: CategoryStat[];
  achievements: AchievementItem[];
}

function toLocalDateKey(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function computeConsecutiveStreak(activeDateKeys: Set<string>): number {
  if (activeDateKeys.size === 0) return 0;

  const today = new Date();
  const todayKey = toLocalDateKey(today.toISOString());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday.toISOString());

  let cursor: Date;
  if (activeDateKeys.has(todayKey)) {
    cursor = new Date(today);
  } else if (activeDateKeys.has(yesterdayKey)) {
    cursor = new Date(yesterday);
  } else {
    return 0;
  }

  let streak = 0;
  while (true) {
    const key = toLocalDateKey(cursor.toISOString());
    if (!activeDateKeys.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function calculateStreakDays(entries: JournalEntry[]): number {
  if (entries.length === 0) return 0;

  const activeDateKeys = new Set<string>();
  for (const entry of entries) {
    const createdKey = toLocalDateKey(entry.createdAt);
    const updatedKey = toLocalDateKey(entry.updatedAt);
    if (createdKey) activeDateKeys.add(createdKey);
    if (updatedKey) activeDateKeys.add(updatedKey);
  }

  return computeConsecutiveStreak(activeDateKeys);
}

export function calculateUnifiedStreakDays(params: {
  entries: JournalEntry[];
  practiceHistory?: PracticeAttemptRecord[];
  arenaHistory?: ArenaAttemptRecord[];
  notes?: DebuggingNote[];
  learningMemory?: LearningMemoryState;
}): number {
  const activeDateKeys = new Set<string>();
  const addKey = (iso?: string) => {
    if (!iso) return;
    const key = toLocalDateKey(iso);
    if (key) activeDateKeys.add(key);
  };

  for (const entry of params.entries) {
    addKey(entry.createdAt);
    addKey(entry.updatedAt);
  }
  for (const p of params.practiceHistory ?? []) addKey(p.attemptedAt);
  for (const a of params.arenaHistory ?? []) addKey(a.attemptedAt);
  for (const n of params.notes ?? []) addKey(n.createdAt);
  for (const ev of params.learningMemory?.activityLog ?? []) addKey(ev.timestamp);

  return computeConsecutiveStreak(activeDateKeys);
}

export function computeJournalStatistics(entries: JournalEntry[]): JournalStatistics {
  const totalErrors = entries.length;
  const solvedErrors = entries.filter((e) => e.status === 'Solved').length;
  const unsolvedErrors = totalErrors - solvedErrors;
  const solveRatePercent =
    totalErrors > 0 ? Math.round((solvedErrors / totalErrors) * 100) : 0;
  const currentStreakDays = calculateStreakDays(entries);

  const languageDistribution: LanguageStat[] = SUPPORTED_LANGUAGE_NAMES.map((lang) => {
    const matching = entries.filter((e) => e.language === lang);
    return {
      language: lang,
      count: matching.length,
      solved: matching.filter((e) => e.status === 'Solved').length,
    };
  });

  // Compute most-used programming language strictly from real counts
  const sortedLangs = [...languageDistribution]
    .filter((l) => l.count > 0)
    .sort((a, b) => b.count - a.count);
  let mostUsedLanguage = 'None yet';
  if (sortedLangs.length > 0) {
    const topLangCount = sortedLangs[0].count;
    const tiedLangs = sortedLangs
      .filter((l) => l.count === topLangCount)
      .map((l) => l.language);
    mostUsedLanguage = tiedLangs.join(' / ');
  }

  // Last 7 days (including today)
  const weeklyActivity: DailyActivityPoint[] = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = toLocalDateKey(d.toISOString());
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const count = entries.filter(
      (entry) => toLocalDateKey(entry.createdAt) === key
    ).length;
    weeklyActivity.push({ dateKey: key, label, count });
  }

  const categoryMap = new Map<string, number>();
  for (const entry of entries) {
    const cat = entry.category.trim() || 'Uncategorized';
    categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + 1);
  }
  const categoryBreakdown: CategoryStat[] = Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  let mostCommonCategory = 'None yet';
  if (categoryBreakdown.length > 0) {
    const topCatCount = categoryBreakdown[0].count;
    const tiedCats = categoryBreakdown
      .filter((c) => c.count === topCatCount)
      .map((c) => c.category);
    mostCommonCategory = tiedCats[0];
    if (tiedCats.length > 1) {
      mostCommonCategory = `${tiedCats[0]} (+${tiedCats.length - 1} tied)`;
    }
  }

  const distinctLanguagesLogged = languageDistribution.filter(
    (l) => l.count > 0
  ).length;

  const achievements: AchievementItem[] = [
    {
      id: 'ach-first-saved',
      title: 'First Error Saved',
      description:
        'Record your very first programming error in the Learning Journal.',
      unlocked: totalErrors >= 1,
      progressLabel: `${Math.min(totalErrors, 1)}/1 recorded`,
    },
    {
      id: 'ach-first-solved',
      title: 'First Error Solved',
      description: 'Mark at least one recorded error as Solved.',
      unlocked: solvedErrors >= 1,
      progressLabel: `${Math.min(solvedErrors, 1)}/1 solved`,
    },
    {
      id: 'ach-five-recorded',
      title: '5 Errors Recorded',
      description:
        'Log 5 programming mistakes to build a personal debugging reference.',
      unlocked: totalErrors >= 5,
      progressLabel: `${Math.min(totalErrors, 5)}/5 recorded`,
    },
    {
      id: 'ach-ten-solved',
      title: '10 Errors Solved',
      description: 'Resolve 10 recorded errors in your Learning Journal.',
      unlocked: solvedErrors >= 10,
      progressLabel: `${Math.min(solvedErrors, 10)}/10 solved`,
    },
    {
      id: 'ach-polyglot',
      title: 'Multi-Language Learner',
      description:
        'Log errors across at least three different supported programming languages.',
      unlocked: distinctLanguagesLogged >= 3,
      progressLabel: `${Math.min(distinctLanguagesLogged, 3)}/3 languages`,
    },
    {
      id: 'ach-streak-7',
      title: '7-Day Learning Streak',
      description:
        'Stay active logging or solving errors for 7 consecutive days.',
      unlocked: currentStreakDays >= 7,
      progressLabel: `${Math.min(currentStreakDays, 7)}/7 days`,
    },
  ];

  return {
    totalErrors,
    solvedErrors,
    unsolvedErrors,
    solveRatePercent,
    currentStreakDays,
    mostUsedLanguage,
    mostCommonCategory,
    languageDistribution,
    weeklyActivity,
    categoryBreakdown,
    achievements,
  };
}
