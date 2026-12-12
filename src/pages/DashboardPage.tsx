import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookMarked,
  BookOpen,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  Film,
  GraduationCap,
  Layers,
  Plus,
  Repeat,
  Target,
  Terminal,
} from 'lucide-react';
import {
  EmptyStateIllustration,
  WelcomeHeroIllustration,
} from '../components/BrandIllustrations';
import { BugBookLogo } from '../components/BugBookLogo';
import {
  LanguageDistributionChart,
  WeeklyActivityChart,
} from '../components/Charts';
import { DEBUGGING_CHALLENGES } from '../data/debuggingChallenges';
import {
  AppPage,
  ArenaSummaryStats,
  JournalEntry,
  LearningMemoryState,
  PracticeMode,
  PracticeSummaryStats,
  ProgrammingLanguage,
  RevisionOutcome,
} from '../types/bugbook';
import { isRevisionItemDue } from '../utils/learningMemoryStorage';
import { analyzeMistakePatterns } from '../utils/mistakePatterns';
import { generatePracticeQuestions } from '../utils/practiceEngine';
import { JournalStatistics } from '../utils/statistics';

interface DashboardPageProps {
  userName: string;
  entries: JournalEntry[];
  stats: JournalStatistics;
  practiceStats: PracticeSummaryStats;
  arenaStats: ArenaSummaryStats;
  notesCount: number;
  learningMemory?: LearningMemoryState;
  unifiedStreakDays?: number;
  onReviewRevision?: (revisionId: string, outcome: RevisionOutcome) => void;
  onOpenExplainer?: () => void;
  onNavigate: (page: AppPage) => void;
  onOpenAddJournal: () => void;
  onOpenNotes: () => void;
  onViewEntry: (entry: JournalEntry) => void;
  onLoadSampleData: () => void;
  onStartPractice?: (config: {
    mode: PracticeMode;
    language: ProgrammingLanguage | 'All';
    topic: string;
  }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  userName,
  entries,
  stats,
  practiceStats,
  arenaStats,
  notesCount,
  learningMemory,
  unifiedStreakDays,
  onReviewRevision,
  onOpenExplainer,
  onNavigate,
  onOpenAddJournal,
  onOpenNotes,
  onViewEntry,
  onLoadSampleData,
  onStartPractice,
}) => {
  const [guideExpanded, setGuideExpanded] = useState(entries.length === 0);
  const effectiveStreakDays = unifiedStreakDays ?? stats.currentStreakDays;
  const dueRevisions = useMemo(
    () =>
      (learningMemory?.revisionItems ?? []).filter((item) =>
        isRevisionItemDue(item)
      ),
    [learningMemory?.revisionItems]
  );

  const recentEntries = useMemo(
    () =>
      [...entries]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, 5),
    [entries]
  );

  const mistakeAnalysis = useMemo(
    () => analyzeMistakePatterns(entries),
    [entries]
  );

  const recommendedPractice = useMemo(
    () => generatePracticeQuestions({ mode: 'recommended', entries }),
    [entries]
  );

  const unlockedAchievementsCount = stats.achievements.filter(
    (a) => a.unlocked
  ).length;

  const statCards = [
    {
      label: 'Total Errors Recorded',
      value: stats.totalErrors,
      detail: 'All journal entries',
      accentClass: 'text-[#7C3AED] dark:text-[#A78BFA]',
    },
    {
      label: 'Solved Errors',
      value: stats.solvedErrors,
      detail: `${stats.solveRatePercent}% resolution rate`,
      accentClass: 'text-[#059669] dark:text-[#10B981]',
    },
    {
      label: 'Unsolved Errors',
      value: stats.unsolvedErrors,
      detail: 'Open for review',
      accentClass: 'text-[#D97706] dark:text-[#F59E0B]',
    },
    {
      label: 'Current Learning Streak',
      value: `${effectiveStreakDays} ${
        effectiveStreakDays === 1 ? 'day' : 'days'
      }`,
      detail:
        effectiveStreakDays > 0
          ? 'Consecutive active days'
          : 'Log an error or practice today to start',
      accentClass: 'text-[#0891B2] dark:text-[#06B6D4]',
    },
  ];

  const guideSteps = [
    {
      title: '1. Analyze an Error',
      description:
        'Paste code and an error message in Error Analyzer to get a plain-English explanation and fix.',
      actionLabel: 'Open Analyzer',
      onClick: () => onNavigate('analyzer'),
    },
    {
      title: '2. Save Mistakes & Notes',
      description:
        'Log errors in My Learning Journal and attach personal Debugging Notes so you never repeat the same mistake.',
      actionLabel: 'Open Journal',
      onClick: () => onNavigate('journal'),
    },
    {
      title: '3. Spot Mistake Patterns',
      description:
        'Mistake Patterns groups your saved entries by topic so you can see where most bugs happen.',
      actionLabel: 'View Patterns',
      onClick: () => onNavigate('patterns'),
    },
    {
      title: '4. Practice & Debug',
      description:
        'Reinforce weak topics in Practice Studio and fix real buggy snippets in Debugging Arena.',
      actionLabel: 'Start Practice',
      onClick: () => onNavigate('practice'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Premium Brand Welcome Hero */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <BugBookLogo variant="horizontal" showTagline />

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F8FAFC] text-balance">
                Welcome back, {userName || 'Programmer'}!
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-[#94A3B8] max-w-2xl leading-relaxed">
                Don&apos;t just fix errors. Understand them, remember them, and stop repeating them.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] active:scale-[0.98] text-white transition-all whitespace-nowrap shrink-0"
              >
                <Bug className="w-4 h-4" />
                <span>Analyze New Error</span>
              </button>
              <button
                type="button"
                onClick={onOpenAddJournal}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-800 dark:text-[#F8FAFC] hover:border-[#8B5CF6]/50 hover:bg-slate-100 dark:hover:bg-[#1D2842] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 text-[#06B6D4]" />
                <span>Add to Journal</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-800 dark:text-[#F8FAFC] hover:border-[#06B6D4]/50 hover:bg-slate-100 dark:hover:bg-[#1D2842] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#06B6D4]" />
                <span>Explore Error Library</span>
              </button>
              {onOpenExplainer && (
                <button
                  type="button"
                  onClick={onOpenExplainer}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                >
                  <Film className="w-4 h-4" />
                  <span>Watch Hinglish Explainer</span>
                </button>
              )}
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <WelcomeHeroIllustration className="w-full max-w-md ml-auto h-auto" />
          </div>
        </div>
      </section>

      {/* Learning Progress Overview (Real Data KPIs) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 hover:border-[#8B5CF6]/40 transition-colors"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              {card.label}
            </p>
            <p
              className={`mt-2 font-display text-3xl font-bold tabular-nums ${card.accentClass}`}
            >
              {card.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-[#94A3B8]">
              {card.detail}
            </p>
          </div>
        ))}
      </section>

      {/* Active Learning Modules Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] hover:border-[#06B6D4]/60 p-5 text-left transition-all duration-150 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <Target className="w-4 h-4 text-[#06B6D4]" />
              <span>Practice Studio</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
            {practiceStats.totalAttempted > 0
              ? `${practiceStats.accuracyPercent}% accuracy`
              : 'No attempts yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
            {practiceStats.correctCount}/{practiceStats.totalAttempted} questions answered correctly
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('arena')}
          className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] hover:border-[#10B981]/60 p-5 text-left transition-all duration-150 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <Terminal className="w-4 h-4 text-[#10B981]" />
              <span>Debugging Arena</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
            {arenaStats.challengesCompleted}/{DEBUGGING_CHALLENGES.length} completed
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
            {arenaStats.totalAttempts > 0
              ? `${arenaStats.successRatePercent}% challenge success rate`
              : 'Interactive code fixing challenges'}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenNotes}
          className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] hover:border-[#8B5CF6]/60 p-5 text-left transition-all duration-150 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <FileText className="w-4 h-4 text-[#8B5CF6]" />
              <span>Debugging Notes</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
            {notesCount} {notesCount === 1 ? 'note' : 'notes'} saved
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Personal tips and reusable fix snippets
          </p>
        </button>
      </section>

      {/* Intelligent Learning Memory: Revision Due Today, Topics & Suggested Next Step */}
      {learningMemory && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Revision Due Today */}
          <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#F8FAFC]">
                  <Repeat className="w-4 h-4 text-[#F59E0B]" />
                  <span>Revision Due Today</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[#F59E0B]">
                  {dueRevisions.length} due
                </span>
              </div>
              {dueRevisions.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-[#94A3B8] leading-relaxed">
                  {learningMemory.revisionItems.length > 0
                    ? 'All caught up! Your scheduled revisions are queued for upcoming days.'
                    : 'Add tricky errors from Error Analyzer or Journal to build your spaced revision queue.'}
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {dueRevisions.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-3 space-y-2"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                        {item.language} · {item.title}
                      </p>
                      {onReviewRevision && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReviewRevision(item.id, 'needs-review')}
                            className="px-2 py-1 text-[11px] font-medium rounded border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10"
                          >
                            Needs Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => onReviewRevision(item.id, 'understood')}
                            className="px-2 py-1 text-[11px] font-medium rounded border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                          >
                            Understood
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline self-start"
            >
              <span>Open Revision Queue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Topics Being Studied & Weak Concepts */}
          <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#F8FAFC]">
                  <Layers className="w-4 h-4 text-[#06B6D4]" />
                  <span>Topics Studied &amp; Focus Areas</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#94A3B8]">
                  {learningMemory.studiedTopics.length} studied
                </span>
              </div>

              {learningMemory.studiedTopics.length === 0 &&
              mistakeAnalysis.topTopics.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-[#94A3B8] leading-relaxed">
                  Complete Learning Path checkpoints, Practice drills, or save Journal errors to track studied topics here.
                </p>
              ) : (
                <div className="mt-3 space-y-2 text-xs">
                  {learningMemory.studiedTopics.length > 0 && (
                    <p className="text-slate-700 dark:text-slate-200">
                      <span className="font-semibold text-slate-500 dark:text-[#94A3B8]">
                        Studied:{' '}
                      </span>
                      {learningMemory.studiedTopics
                        .slice(-3)
                        .map((k) => k.replace('::', ' · '))
                        .join(' | ')}
                    </p>
                  )}
                  {mistakeAnalysis.topTopics.length > 0 && (
                    <p className="text-amber-700 dark:text-amber-300">
                      <span className="font-semibold">Weak Concepts: </span>
                      {mistakeAnalysis.topTopics
                        .slice(0, 2)
                        .map((t) => `${t.language} ${t.topic} (${t.unsolvedCount} open)`)
                        .join(' · ')}
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE] hover:underline self-start"
            >
              <span>Continue Learning Paths</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Suggested Next Activity & Memory Log */}
          <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-[#F8FAFC]">
                  <Compass className="w-4 h-4 text-[#8B5CF6]" />
                  <span>Suggested Next Step</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-[#94A3B8]">
                  {learningMemory.goals.filter((g) => !g.completed).length} active goals
                </span>
              </div>

              <p className="mt-2.5 text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                {dueRevisions.length > 0
                  ? `Review "${dueRevisions[0].title}" in your Spaced Revision Queue before it fades.`
                  : !recommendedPractice.insufficientData &&
                      recommendedPractice.matchedTopics[0]
                    ? `Practice ${recommendedPractice.matchedTopics[0].language} ${recommendedPractice.matchedTopics[0].topic} based on your recorded mistakes.`
                    : entries.length === 0
                      ? 'Analyze your first error or start a Beginner Learning Path checkpoint.'
                      : 'Check your Learning Goals and Before-vs-After progress on the Progress page.'}
              </p>

              {learningMemory.activityLog.length > 0 && (
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  Latest: {learningMemory.activityLog[0].title}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onNavigate(
                  dueRevisions.length > 0
                    ? 'progress'
                    : entries.length === 0
                      ? 'learn'
                      : 'practice'
                )
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline self-start"
            >
              <span>
                {dueRevisions.length > 0
                  ? 'Review Now'
                  : entries.length === 0
                    ? 'Explore Learning Paths'
                    : 'Go to Practice Studio'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Main Content Grid: Recent Debugging Activity + Language Distribution */}
      {entries.length === 0 ? (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-8 sm:p-10 text-center">
          <div className="mx-auto mb-4">
            <EmptyStateIllustration kind="journal" className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Your Learning Journal is Ready
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
            You have not recorded any errors yet. Paste a compiler or runtime error in the Error Analyzer to understand what went wrong and build your personal mistake log.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              <Bug className="w-4 h-4" />
              <span>Analyze Your First Error</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
            >
              <span>Load 4 Sample Entries</span>
            </button>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* A. Recent Debugging Activity */}
          <section className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#24314F]">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Recent Debugging Activity
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-[#24314F]">
              {recentEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#1A243C] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                      {entry.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span>{entry.language}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{entry.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        entry.status === 'Solved'
                          ? 'text-[#059669] dark:text-[#10B981]'
                          : 'text-[#D97706] dark:text-[#F59E0B]'
                      }`}
                    >
                      {entry.status === 'Solved' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span>{entry.status}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewEntry(entry)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]/50 hover:bg-slate-100 dark:hover:bg-[#0B1020] transition-colors"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* B. Language Distribution */}
          <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC] mb-5">
              Language Distribution
            </h3>
            <LanguageDistributionChart
              data={stats.languageDistribution}
              total={stats.totalErrors}
            />
          </section>
        </div>
      )}

      {/* Most Repeated Mistakes & Recommended Practice (100% Real Data) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Repeated Mistakes */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Repeat className="w-4.5 h-4.5 text-[#F59E0B]" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Most Repeated Mistakes
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('patterns')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
              >
                <span>Inspect patterns</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {entries.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-[#94A3B8] leading-relaxed">
                Once you log errors in your Learning Journal, BugBook automatically groups repeated error signatures and high-frequency topics here.
              </p>
            ) : mistakeAnalysis.repeatedMistakes.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                {mistakeAnalysis.repeatedMistakes.slice(0, 3).map((rep) => (
                  <div
                    key={rep.key}
                    className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                        {rep.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                        {rep.language} · {rep.count} times ·{' '}
                        {rep.unsolvedCount > 0
                          ? `${rep.unsolvedCount} unsolved`
                          : 'all solved'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onViewEntry(rep.latestEntry)}
                      className="text-xs font-medium text-[#0891B2] dark:text-[#22D3EE] hover:underline shrink-0"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {mistakeAnalysis.topTopics.slice(0, 3).map((topic) => (
                  <div
                    key={topic.id}
                    className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                        {topic.language} · {topic.topic}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                        {topic.solvedCount} solved · {topic.unsolvedCount} unsolved · {topic.trend}
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#F59E0B] shrink-0">
                      {topic.totalCount} {topic.totalCount === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recommended Practice */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="w-4.5 h-4.5 text-[#06B6D4]" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Recommended Practice
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Rule-based match
              </span>
            </div>

            {recommendedPractice.insufficientData ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-[#94A3B8] leading-relaxed">
                Record an error in your journal to unlock personalized drills matched to your weak topics, or start Topic / Mixed Practice directly.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                  {recommendedPractice.reasonSummary}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recommendedPractice.matchedTopics.slice(0, 4).map((item) => (
                    <div
                      key={`${item.language}::${item.topic}`}
                      className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-[#F8FAFC] truncate">
                        {item.language} · {item.topic}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#0891B2] dark:text-[#22D3EE] shrink-0">
                        {item.count} {item.count === 1 ? 'error' : 'errors'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!recommendedPractice.insufficientData && onStartPractice) {
                  const top = recommendedPractice.matchedTopics[0];
                  onStartPractice({
                    mode: 'recommended',
                    language: top?.language ?? 'All',
                    topic: top?.topic ?? 'All',
                  });
                } else {
                  onNavigate('practice');
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#0891B2] hover:bg-[#0E7490] dark:bg-[#06B6D4] dark:hover:bg-[#0891B2] text-white dark:text-[#0B1020] transition-colors"
            >
              <Target className="w-3.5 h-3.5" />
              <span>
                {recommendedPractice.insufficientData
                  ? 'Explore Practice Studio'
                  : `Start Recommended Practice (${recommendedPractice.questions.length})`}
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Beginner-Friendly Quick Guide (Collapsible) */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] overflow-hidden">
        <button
          type="button"
          onClick={() => setGuideExpanded((prev) => !prev)}
          aria-expanded={guideExpanded}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-[#1A243C] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-[#8B5CF6] shrink-0" />
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                How BugBook Works — Quick Beginner Guide
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                A 4-step workflow connecting Error Analyzer, Journal, Mistake Patterns, and Practice.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] shrink-0">
            <span>{guideExpanded ? 'Hide guide' : 'Show guide'}</span>
            {guideExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {guideExpanded && (
          <div className="px-6 pb-5 pt-1 border-t border-slate-200 dark:border-[#24314F] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {guideSteps.map((step) => (
              <div
                key={step.title}
                className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                    {step.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={step.onClick}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline self-start"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Progress Overview + Weekly Activity + Quick Navigation */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Learning Activity */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Weekly Learning Activity
            </h3>
            <span className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Last 7 days
            </span>
          </div>
          <WeeklyActivityChart data={stats.weeklyActivity} />
        </section>

        {/* Progress Overview */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Progress Overview
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
              >
                <span>Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {stats.totalErrors === 0 ? (
              <p className="mt-6 text-sm text-slate-500 dark:text-[#94A3B8]">
                Log your first error to track solving rate, top language, and unlocked achievements.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-[#94A3B8]">
                      Solving Rate
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-[#059669] dark:text-[#10B981]">
                      {stats.solveRatePercent}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-[width] duration-500 ease-out"
                      style={{
                        width: `${Math.max(
                          stats.solveRatePercent,
                          stats.solvedErrors > 0 ? 4 : 0
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-[#24314F] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-[#94A3B8]">
                      Top Language
                    </span>
                    <span className="font-medium text-slate-900 dark:text-[#F8FAFC]">
                      {stats.mostUsedLanguage}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-[#94A3B8]">
                      Top Category
                    </span>
                    <span className="font-medium text-slate-900 dark:text-[#F8FAFC] truncate max-w-[160px]">
                      {stats.mostCommonCategory}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-[#94A3B8]">
                      Achievements Unlocked
                    </span>
                    <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-[#F8FAFC]">
                      {unlockedAchievementsCount}/{stats.achievements.length}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]/50 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#8B5CF6]" />
            <span>Open My Progress</span>
          </button>
        </section>

        {/* Quick Navigation */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Quick Navigation
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
              Jump directly into your debugging workflow.
            </p>
          </div>

          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#8B5CF6]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <Bug className="w-4 h-4 text-[#F43F5E]" />
                <span>Analyze an Error</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#8B5CF6]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <BookMarked className="w-4 h-4 text-[#8B5CF6]" />
                <span>Open Learning Journal</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('patterns')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#F59E0B]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <Layers className="w-4 h-4 text-[#F59E0B]" />
                <span>Inspect Mistake Patterns</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#06B6D4]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <Target className="w-4 h-4 text-[#06B6D4]" />
                <span>Open Practice Studio</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#10B981]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <Terminal className="w-4 h-4 text-[#10B981]" />
                <span>Open Debugging Arena</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#06B6D4]/50 text-left transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
                <GraduationCap className="w-4 h-4 text-[#06B6D4]" />
                <span>Learn Programming</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
