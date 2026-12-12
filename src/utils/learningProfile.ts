import { DEBUGGING_CHALLENGES } from '../data/debuggingChallenges';
import { LESSONS } from '../data/lessons';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppSettings,
  ArenaAttemptRecord,
  CompletedQuizRecord,
  DebuggingNote,
  JournalEntry,
  LearningProfileSummary,
  PracticeAttemptRecord,
  ProfileMilestone,
  ProfileTopicInsight,
  ProgrammingLanguage,
  WeeklyLearningReport,
} from '../types/bugbook';
import { computeArenaStats } from './arenaStorage';
import { analyzeMistakePatterns } from './mistakePatterns';
import { computePracticeStats } from './practiceStorage';
import { JournalStatistics } from './statistics';

function createEmptyLanguageCounts(): Record<string, number> {
  return Object.fromEntries(SUPPORTED_LANGUAGE_NAMES.map((lang) => [lang, 0]));
}

function topTiedLanguages(counts: Record<string, number>): string {
  const entries = SUPPORTED_LANGUAGE_NAMES.map((lang) => ({
    lang,
    count: counts[lang] ?? 0,
  })).filter((x) => x.count > 0);
  if (entries.length === 0) return 'None yet';
  entries.sort((a, b) => b.count - a.count);
  const maxCount = entries[0].count;
  return entries
    .filter((e) => e.count === maxCount)
    .map((e) => e.lang)
    .join(' / ');
}

export function computeLearningProfile(params: {
  settings: AppSettings;
  entries: JournalEntry[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  notes: DebuggingNote[];
  completedQuizzes: Record<string, CompletedQuizRecord>;
  stats: JournalStatistics;
}): LearningProfileSummary {
  const {
    settings,
    entries,
    practiceHistory,
    arenaHistory,
    notes,
    completedQuizzes,
    stats,
  } = params;

  const selectedLanguages: ProgrammingLanguage[] =
    settings.selectedLanguages && settings.selectedLanguages.length > 0
      ? settings.selectedLanguages
      : [settings.defaultLanguage];

  // Count distinct actions per language (each record counted once)
  const langActivityCounts = createEmptyLanguageCounts();
  for (const e of entries) {
    langActivityCounts[e.language] = (langActivityCounts[e.language] ?? 0) + 1;
  }
  for (const p of practiceHistory) {
    langActivityCounts[p.language] = (langActivityCounts[p.language] ?? 0) + 1;
  }
  for (const a of arenaHistory) {
    langActivityCounts[a.language] = (langActivityCounts[a.language] ?? 0) + 1;
  }
  for (const n of notes) {
    langActivityCounts[n.language] = (langActivityCounts[n.language] ?? 0) + 1;
  }

  const mostPracticedLanguage = topTiedLanguages(langActivityCounts);

  const practiceStats = computePracticeStats(practiceHistory);
  const arenaStats = computeArenaStats(arenaHistory);
  const patternAnalysis = analyzeMistakePatterns(entries);

  const strongestMap = new Map<string, ProfileTopicInsight>();
  const needingMap = new Map<string, ProfileTopicInsight>();

  // 1. Evaluate Practice Studio topics
  for (const p of practiceStats.topicStats) {
    const key = `${p.language}::${p.topic}`;
    if (p.accuracyPercent >= 70 && p.correct >= 1) {
      strongestMap.set(key, {
        language: p.language,
        topic: p.topic,
        metricLabel: `${p.accuracyPercent}% practice accuracy (${p.correct}/${p.attempted})`,
        reason: 'Consistent accuracy in Practice Studio.',
      });
    } else if (p.accuracyPercent < 70) {
      needingMap.set(key, {
        language: p.language,
        topic: p.topic,
        metricLabel: `${p.accuracyPercent}% practice accuracy (${p.correct}/${p.attempted})`,
        reason: 'Low practice accuracy in recent attempts.',
      });
    }
  }

  // 2. Evaluate Debugging Arena topics
  for (const a of arenaStats.topicStats) {
    const key = `${a.language}::${a.topic}`;
    if (a.successRatePercent >= 70 && a.solved >= 1) {
      if (!needingMap.has(key)) {
        strongestMap.set(key, {
          language: a.language,
          topic: a.topic,
          metricLabel: `${a.successRatePercent}% arena success (${a.solved}/${a.attempted})`,
          reason: 'Solved debugging challenges in this topic.',
        });
      }
    } else if (a.successRatePercent < 70) {
      needingMap.set(key, {
        language: a.language,
        topic: a.topic,
        metricLabel: `${a.successRatePercent}% arena success (${a.solved}/${a.attempted})`,
        reason: 'Debugging challenges in this topic still need attention.',
      });
    }
  }

  // 3. Evaluate Mistake Pattern topics from Learning Journal
  for (const t of patternAnalysis.topics) {
    if (t.topic === 'Uncategorized') continue;
    const key = `${t.language}::${t.topic}`;
    if (t.unsolvedCount > 0) {
      needingMap.set(key, {
        language: t.language,
        topic: t.topic,
        metricLabel: `${t.unsolvedCount} unsolved of ${t.totalCount} recorded`,
        reason:
          t.totalCount >= 2
            ? 'Multiple recorded mistakes with open unsolved entries.'
            : 'Has an unsolved journal entry.',
      });
      strongestMap.delete(key);
    } else if (t.solvedCount >= 1 && !needingMap.has(key) && !strongestMap.has(key)) {
      strongestMap.set(key, {
        language: t.language,
        topic: t.topic,
        metricLabel: `${t.solvedCount}/${t.totalCount} journal errors solved`,
        reason: 'All recorded mistakes in this topic are resolved.',
      });
    }
  }

  const strongestTopics = Array.from(strongestMap.values()).slice(0, 5);
  const topicsNeedingPractice = Array.from(needingMap.values()).slice(0, 5);

  // Recent learning milestones strictly from real user actions
  const milestones: ProfileMilestone[] = [];

  for (const entry of entries) {
    if (entry.status === 'Solved') {
      milestones.push({
        id: `ms-journal-${entry.id}`,
        title: `Solved: ${entry.title}`,
        detail: `${entry.language} · Learning Journal`,
        timestamp: entry.updatedAt,
      });
    }
  }

  const challengeTitleMap = new Map(
    DEBUGGING_CHALLENGES.map((c) => [c.id, c.title])
  );
  const solvedArenaIds = new Set<string>();
  for (const a of arenaHistory) {
    if (a.solved && !solvedArenaIds.has(a.challengeId)) {
      solvedArenaIds.add(a.challengeId);
      milestones.push({
        id: `ms-arena-${a.challengeId}`,
        title: `Completed Challenge: ${challengeTitleMap.get(a.challengeId) ?? a.challengeId}`,
        detail: `${a.language} · Debugging Arena`,
        timestamp: a.attemptedAt,
      });
    }
  }

  const latestTimestamp = (list: JournalEntry[]): string | undefined => {
    let bestMs = -Infinity;
    let bestIso: string | undefined;
    for (const item of list) {
      const ms = Date.parse(item.updatedAt);
      if (!Number.isNaN(ms) && ms > bestMs) {
        bestMs = ms;
        bestIso = item.updatedAt;
      }
    }
    return bestIso;
  };

  const latestAnyEntryAt = latestTimestamp(entries);
  const latestSolvedEntryAt = latestTimestamp(
    entries.filter((e) => e.status === 'Solved')
  );

  for (const ach of stats.achievements) {
    if (ach.unlocked) {
      const ts =
        ach.id === 'ach-first-solved' || ach.id === 'ach-five-solved'
          ? latestSolvedEntryAt ?? latestAnyEntryAt
          : latestAnyEntryAt;
      milestones.push({
        id: `ms-ach-${ach.id}`,
        title: `Achievement: ${ach.title}`,
        detail: ach.description,
        timestamp: ts,
      });
    }
  }

  const lessonMap = new Map(LESSONS.map((l) => [l.id, l.title]));
  for (const [lessonId, quiz] of Object.entries(completedQuizzes)) {
    milestones.push({
      id: `ms-quiz-${lessonId}`,
      title: `Completed Quiz: ${lessonMap.get(lessonId) ?? lessonId}`,
      detail: `Score ${quiz.score}/${quiz.total} · Learn Programming`,
      timestamp: quiz.completedAt,
    });
  }

  milestones.sort((a, b) => {
    const aMs = a.timestamp ? Date.parse(a.timestamp) : -Infinity;
    const bMs = b.timestamp ? Date.parse(b.timestamp) : -Infinity;
    return (Number.isNaN(bMs) ? -Infinity : bMs) - (Number.isNaN(aMs) ? -Infinity : aMs);
  });

  const totalActions =
    entries.length +
    practiceHistory.length +
    arenaHistory.length +
    notes.length;

  return {
    selectedLanguages,
    mostPracticedLanguage,
    strongestTopics,
    topicsNeedingPractice,
    totalActivity: {
      totalActions,
      journalErrors: entries.length,
      practiceAttempts: practiceHistory.length,
      arenaAttempts: arenaHistory.length,
      notesCount: notes.length,
    },
    recentMilestones: milestones.slice(0, 6),
  };
}

function getMondayStart(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0 = Sun, 1 = Mon...
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatWeekRangeLabel(start: Date, end: Date, isCurrentWeek: boolean): string {
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const range = `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', opts)}`;
  return isCurrentWeek ? `This Week (${range})` : `Week of ${range}`;
}

/**
 * Generates weekly learning reports grouped by real calendar weeks (Mon-Sun).
 * Always includes the current week, plus any past week that has real stored activity.
 * Never fabricates historical data.
 */
export function computeWeeklyReports(params: {
  entries: JournalEntry[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  notes: DebuggingNote[];
}): WeeklyLearningReport[] {
  const { entries, practiceHistory, arenaHistory, notes } = params;

  const now = new Date();
  const currentMonday = getMondayStart(now);
  const currentWeekKey = toDateKey(currentMonday);

  const weekKeys = new Set<string>([currentWeekKey]);

  const registerIsoWeek = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return;
    weekKeys.add(toDateKey(getMondayStart(parsed)));
  };

  for (const e of entries) {
    registerIsoWeek(e.createdAt);
    if (e.status === 'Solved') registerIsoWeek(e.updatedAt);
  }
  for (const p of practiceHistory) registerIsoWeek(p.attemptedAt);
  for (const a of arenaHistory) registerIsoWeek(a.attemptedAt);
  for (const n of notes) registerIsoWeek(n.createdAt);

  const sortedWeekKeys = Array.from(weekKeys).sort((a, b) =>
    b.localeCompare(a)
  );

  return sortedWeekKeys.map((weekKey) => {
    const [y, m, d] = weekKey.split('-').map(Number);
    const weekStart = new Date(y, m - 1, d, 0, 0, 0, 0);
    const weekEnd = new Date(y, m - 1, d + 6, 23, 59, 59, 999);
    const isCurrentWeek = weekKey === currentWeekKey;

    const inWeek = (iso: string) => {
      const dt = new Date(iso);
      return (
        !Number.isNaN(dt.getTime()) &&
        dt.getTime() >= weekStart.getTime() &&
        dt.getTime() <= weekEnd.getTime()
      );
    };

    const weekEntriesCreated = entries.filter((e) => inWeek(e.createdAt));
    const weekEntriesSolved = entries.filter(
      (e) => e.status === 'Solved' && inWeek(e.updatedAt)
    );
    const weekPractice = practiceHistory.filter((p) => inWeek(p.attemptedAt));
    const weekArena = arenaHistory.filter((a) => inWeek(a.attemptedAt));
    const weekNotes = notes.filter((n) => inWeek(n.createdAt));

    const practiceCorrect = weekPractice.filter((p) => p.isCorrect).length;
    const practiceAccuracyPercent =
      weekPractice.length > 0
        ? Math.round((practiceCorrect / weekPractice.length) * 100)
        : null;

    const completedChallengesSet = new Set(
      weekArena.filter((a) => a.solved).map((a) => a.challengeId)
    );

    const langCounts = createEmptyLanguageCounts();
    for (const e of weekEntriesCreated) {
      langCounts[e.language] = (langCounts[e.language] ?? 0) + 1;
    }
    for (const p of weekPractice) {
      langCounts[p.language] = (langCounts[p.language] ?? 0) + 1;
    }
    for (const a of weekArena) {
      langCounts[a.language] = (langCounts[a.language] ?? 0) + 1;
    }
    for (const n of weekNotes) {
      langCounts[n.language] = (langCounts[n.language] ?? 0) + 1;
    }

    const mostActiveLanguage = topTiedLanguages(langCounts);

    const topicsSet = new Set<string>();
    for (const p of weekPractice) topicsSet.add(`${p.language}: ${p.topic}`);
    for (const a of weekArena) topicsSet.add(`${a.language}: ${a.topic}`);
    const topicsPracticed = Array.from(topicsSet);

    // Suggested next learning goals based on real data
    const suggestedNextGoals: string[] = [];
    const unsolvedCount = entries.filter((e) => e.status === 'Unsolved').length;
    if (unsolvedCount > 0) {
      suggestedNextGoals.push(
        `Review and resolve your ${unsolvedCount} unsolved ${
          unsolvedCount === 1 ? 'error' : 'errors'
        } in My Learning Journal.`
      );
    }
    if (weekPractice.length === 0) {
      suggestedNextGoals.push(
        entries.length > 0
          ? 'Complete a Recommended Practice session in Practice Studio.'
          : 'Try Mixed Practice in Practice Studio to warm up core concepts.'
      );
    } else if (practiceAccuracyPercent !== null && practiceAccuracyPercent < 70) {
      suggestedNextGoals.push(
        `Practice accuracy is ${practiceAccuracyPercent}% this week—revisit explanations for missed topics.`
      );
    }
    if (completedChallengesSet.size === 0) {
      suggestedNextGoals.push(
        'Solve at least 1 debugging challenge in Debugging Arena.'
      );
    }
    if (weekEntriesCreated.length === 0 && entries.length === 0) {
      suggestedNextGoals.push(
        'Analyze an error in Error Analyzer and save it to start tracking mistake patterns.'
      );
    }
    if (suggestedNextGoals.length === 0) {
      suggestedNextGoals.push(
        'Great momentum! Try a Medium or Hard challenge in Debugging Arena or document key takeaways in Debugging Notes.'
      );
    }

    return {
      weekKey,
      weekLabel: formatWeekRangeLabel(weekStart, weekEnd, isCurrentWeek),
      startDateIso: weekStart.toISOString(),
      endDateIso: weekEnd.toISOString(),
      isCurrentWeek,
      errorsRecorded: weekEntriesCreated.length,
      errorsSolved: weekEntriesSolved.length,
      practiceAttempted: weekPractice.length,
      practiceCorrect,
      practiceAccuracyPercent,
      challengesCompleted: completedChallengesSet.size,
      mostActiveLanguage,
      topicsPracticed,
      suggestedNextGoals: suggestedNextGoals.slice(0, 3),
    };
  });
}
