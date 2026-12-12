import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Bug,
  Calendar,
  CheckCircle2,
  Compass,
  Lock,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  Target,
  Terminal,
  Trash2,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import {
  EmptyStateIllustration,
  ProgressIllustration,
} from '../components/BrandIllustrations';
import {
  CategoryBreakdownChart,
  LanguageDistributionChart,
  RevisionStatusChart,
  SolvedComparisonChart,
  WeeklyActivityChart,
} from '../components/Charts';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DEBUGGING_CHALLENGES } from '../data/debuggingChallenges';
import { ERROR_LIBRARY } from '../data/errorLibrary';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppPage,
  ArenaAttemptRecord,
  ArenaSummaryStats,
  JournalEntry,
  LearningMemoryState,
  LearningProfileSummary,
  PracticeAttemptRecord,
  PracticeSummaryStats,
  ProgrammingLanguage,
  RevisionOutcome,
  WeeklyLearningReport,
} from '../types/bugbook';
import {
  computeBeforeAfterComparison,
  isRevisionItemDue,
} from '../utils/learningMemoryStorage';
import { JournalStatistics } from '../utils/statistics';

interface ProgressPageProps {
  stats: JournalStatistics;
  entries?: JournalEntry[];
  practiceStats: PracticeSummaryStats;
  arenaStats: ArenaSummaryStats;
  practiceHistory?: PracticeAttemptRecord[];
  arenaHistory?: ArenaAttemptRecord[];
  learningMemory?: LearningMemoryState;
  learningProfile: LearningProfileSummary;
  weeklyReports: WeeklyLearningReport[];
  onAddGoal?: (
    title: string,
    language: ProgrammingLanguage | 'All',
    targetTopic?: string
  ) => void;
  onToggleGoal?: (goalId: string) => void;
  onRemoveGoal?: (goalId: string) => void;
  onReviewRevision?: (revisionId: string, outcome: RevisionOutcome) => void;
  onResetLearningMemory?: () => void;
  onNavigate: (page: AppPage) => void;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  stats,
  entries = [],
  practiceStats,
  arenaStats,
  practiceHistory = [],
  arenaHistory = [],
  learningMemory,
  learningProfile,
  weeklyReports,
  onAddGoal,
  onToggleGoal,
  onRemoveGoal,
  onReviewRevision,
  onResetLearningMemory,
  onNavigate,
}) => {
  const [selectedWeekKey, setSelectedWeekKey] = useState<string>(
    weeklyReports[0]?.weekKey ?? ''
  );
  const [goalTitle, setGoalTitle] = useState('');
  const [goalLanguage, setGoalLanguage] = useState<ProgrammingLanguage | 'All'>('All');
  const [revisionFilter, setRevisionFilter] = useState<'All' | 'Due' | 'Scheduled' | 'Understood'>('All');
  const [confirmResetMemory, setConfirmResetMemory] = useState(false);

  useEffect(() => {
    if (
      weeklyReports.length > 0 &&
      !weeklyReports.some((w) => w.weekKey === selectedWeekKey)
    ) {
      setSelectedWeekKey(weeklyReports[0].weekKey);
    }
  }, [weeklyReports, selectedWeekKey]);

  const activeWeekReport =
    weeklyReports.find((w) => w.weekKey === selectedWeekKey) ?? weeklyReports[0];

  const unlockedCount = stats.achievements.filter((a) => a.unlocked).length;

  const beforeAfter = useMemo(
    () =>
      learningMemory
        ? computeBeforeAfterComparison({
            entries,
            practiceHistory,
            arenaHistory,
            learningMemory,
          })
        : null,
    [arenaHistory, entries, learningMemory, practiceHistory]
  );

  const revisionItems = learningMemory?.revisionItems ?? [];
  const dueRevisionCount = revisionItems.filter((item) =>
    isRevisionItemDue(item)
  ).length;
  const scheduledRevisionCount = revisionItems.filter(
    (item) => !isRevisionItemDue(item) && item.status !== 'Understood'
  ).length;
  const understoodRevisionCount = revisionItems.filter(
    (item) => item.status === 'Understood'
  ).length;

  const filteredRevisions = useMemo(() => {
    if (revisionFilter === 'Due') {
      return revisionItems.filter((item) => isRevisionItemDue(item));
    }
    if (revisionFilter === 'Scheduled') {
      return revisionItems.filter(
        (item) => !isRevisionItemDue(item) && item.status !== 'Understood'
      );
    }
    if (revisionFilter === 'Understood') {
      return revisionItems.filter((item) => item.status === 'Understood');
    }
    return revisionItems;
  }, [revisionFilter, revisionItems]);

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim() || !onAddGoal) return;
    onAddGoal(goalTitle.trim(), goalLanguage);
    setGoalTitle('');
  };

  const renderLearningMemorySections = () => {
    if (!learningMemory) return null;

    return (
      <>
        {/* Learning Goals Manager */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 text-[#06B6D4]" />
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Personal Learning Goals
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Track concrete milestones across languages and mark them complete as you improve.
                </p>
              </div>
            </div>

            {onResetLearningMemory && (
              <button
                type="button"
                onClick={() => setConfirmResetMemory(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Goals &amp; Memory</span>
              </button>
            )}
          </div>

          {onAddGoal && (
            <form onSubmit={handleGoalSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g., Master Rust borrowing without clone workarounds"
                aria-label="New learning goal"
                className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              />
              <select
                value={goalLanguage}
                onChange={(e) =>
                  setGoalLanguage(e.target.value as ProgrammingLanguage | 'All')
                }
                aria-label="Goal programming language"
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              >
                <option value="All">All Languages</option>
                {SUPPORTED_LANGUAGE_NAMES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!goalTitle.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </form>
          )}

          {learningMemory.goals.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              No learning goals saved yet. Add a focused debugging or language goal above.
            </p>
          ) : (
            <ul className="space-y-2">
              {learningMemory.goals.map((goal) => (
                <li
                  key={goal.id}
                  className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {onToggleGoal && (
                      <button
                        type="button"
                        onClick={() => onToggleGoal(goal.id)}
                        aria-label={`Toggle goal ${goal.title}`}
                        className={`mt-0.5 w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          goal.completed
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {goal.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-[#F8FAFC]'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                        {goal.language} · Created {new Date(goal.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {onRemoveGoal && (
                    <button
                      type="button"
                      onClick={() => onRemoveGoal(goal.id)}
                      aria-label={`Remove goal ${goal.title}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Spaced Revision Queue & Retention Chart */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Repeat className="w-5 h-5 text-[#F59E0B]" />
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Spaced Revision Queue
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Revisit tricky errors at spaced intervals until they are genuinely understood.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Due', 'Scheduled', 'Understood'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRevisionFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    revisionFilter === tab
                      ? 'bg-[#8B5CF6] text-white'
                      : 'border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
                Revision Retention Breakdown
              </p>
              <RevisionStatusChart
                dueCount={dueRevisionCount}
                scheduledCount={scheduledRevisionCount}
                understoodCount={understoodRevisionCount}
              />
            </div>

            <div className="lg:col-span-2 space-y-3">
              {filteredRevisions.length === 0 ? (
                <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-6 text-center">
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    {revisionItems.length === 0
                      ? 'No spaced revision items yet. Click "Add to Revision" from Error Analyzer or Journal entries.'
                      : `No revision items in the ${revisionFilter} filter right now.`}
                  </p>
                </div>
              ) : (
                filteredRevisions.map((item) => {
                  const due = isRevisionItemDue(item);
                  return (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8] tabular-nums">
                            {item.language} · {item.errorCategory} ·{' '}
                            {due ? 'Due Now' : item.status} · Next:{' '}
                            {new Date(item.nextReviewAt).toLocaleDateString()}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                            {item.title}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
                          {item.understandingHistory.length} review(s)
                        </span>
                      </div>

                      {item.explanation && (
                        <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                          {item.explanation}
                        </p>
                      )}

                      {onReviewRevision && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onReviewRevision(item.id, 'needs-review')}
                            className="px-2.5 py-1 text-xs font-medium rounded-md border border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 transition-colors"
                          >
                            Needs More Practice
                          </button>
                          <button
                            type="button"
                            onClick={() => onReviewRevision(item.id, 'improved')}
                            className="px-2.5 py-1 text-xs font-medium rounded-md border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                          >
                            Improved
                          </button>
                          <button
                            type="button"
                            onClick={() => onReviewRevision(item.id, 'understood')}
                            className="px-2.5 py-1 text-xs font-medium rounded-md border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 transition-colors"
                          >
                            Understood
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Before-and-After Learning Comparison */}
        {beforeAfter && (
          <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Before-and-After Learning Comparison
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Calculated strictly from your stored Journal resolutions, Spaced Revision reviews, and early vs recent Practice accuracy.
                </p>
              </div>
            </div>

            {!beforeAfter.hasComparisonData ? (
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Save mistakes, review spaced revisions, or complete at least 4 practice questions to view real before-and-after growth.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      Journal Errors Resolved
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                      {beforeAfter.journalResolvedCount} / {beforeAfter.journalTotalCount}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      Revision Progression
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#06B6D4]">
                      {beforeAfter.revisionImprovedCount} improved · {beforeAfter.revisionUnderstoodCount} understood
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                    <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                      Early vs Recent Practice Accuracy
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                      {beforeAfter.practiceFirstAccuracy !== null &&
                      beforeAfter.practiceRecentAccuracy !== null
                        ? `${beforeAfter.practiceFirstAccuracy}% → ${beforeAfter.practiceRecentAccuracy}%`
                        : 'Need 4+ attempts'}
                    </p>
                  </div>
                </div>

                {beforeAfter.topicProgressions.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {beforeAfter.topicProgressions.map((prog) => (
                      <div
                        key={`${prog.language}::${prog.topic}`}
                        className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
                          {prog.language} · {prog.topic}
                        </p>
                        <p className="text-slate-500 dark:text-[#94A3B8]">
                          Before: {prog.initialSignal} → After: {prog.currentSignal}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        <ConfirmDialog
          open={confirmResetMemory}
          title="Reset Learning Goals & Memory?"
          description="This clears your Learning Goals, Spaced Revision Queue, and Learning Path checkpoints while keeping your Journal entries and Notes intact."
          confirmLabel="Reset Memory"
          onConfirm={() => {
            setConfirmResetMemory(false);
            onResetLearningMemory?.();
          }}
          onCancel={() => setConfirmResetMemory(false)}
        />
      </>
    );
  };

  const renderLearningProfileSection = () => (
    <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <UserCheck className="w-5 h-5 text-[#8B5CF6]" />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              My Learning Profile
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Summary built strictly from your recorded errors, practice, arena attempts, and notes.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
        >
          Update Focus Languages
        </button>
      </div>

      {/* Top Profile Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Selected Languages
          </p>
          <p className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {learningProfile.selectedLanguages.join(' · ')}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Chosen in Settings
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Most Practiced Language
          </p>
          <p className="mt-1.5 font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {learningProfile.mostPracticedLanguage}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Across journal, practice, arena, and notes
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Total Recorded Activity
          </p>
          <p className="mt-1.5 font-display text-xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
            {learningProfile.totalActivity.totalActions}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
            {learningProfile.totalActivity.journalErrors} errors ·{' '}
            {learningProfile.totalActivity.practiceAttempts} practice ·{' '}
            {learningProfile.totalActivity.arenaAttempts} arena ·{' '}
            {learningProfile.totalActivity.notesCount} notes
          </p>
        </div>
      </div>

      {/* Strongest Topics vs Topics Needing More Practice */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Strongest Recorded Topics
            </h4>
          </div>

          {learningProfile.strongestTopics.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] leading-relaxed">
              No strong topics recorded yet. Resolve journal errors or score 70%+ in Practice Studio / Debugging Arena to highlight strengths.
            </p>
          ) : (
            <ul className="space-y-2">
              {learningProfile.strongestTopics.map((item) => (
                <li
                  key={`strong-${item.language}-${item.topic}`}
                  className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      {item.language} · {item.topic}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-[#10B981]">
                      {item.metricLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                    {item.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Topics Needing More Practice
            </h4>
          </div>

          {learningProfile.topicsNeedingPractice.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-[#94A3B8] leading-relaxed">
              No weak topics flagged right now. Any topic with unsolved journal entries or accuracy under 70% will appear here automatically.
            </p>
          ) : (
            <ul className="space-y-2">
              {learningProfile.topicsNeedingPractice.map((item) => (
                <li
                  key={`weak-${item.language}-${item.topic}`}
                  className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      {item.language} · {item.topic}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-amber-600 dark:text-[#F59E0B]">
                      {item.metricLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                    {item.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Learning Milestones */}
      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Recent Learning Milestones
          </h4>
        </div>

        {learningProfile.recentMilestones.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            No milestones recorded yet. Solve a journal error, finish a Debugging Arena challenge, or complete a lesson quiz to log your first milestone.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {learningProfile.recentMilestones.map((ms) => (
              <div
                key={ms.id}
                className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3.5 py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                    {ms.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {ms.detail}
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                  {ms.timestamp
                    ? new Date(ms.timestamp).toLocaleDateString()
                    : 'Recorded'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );

  const renderWeeklyReportSection = () => {
    if (!activeWeekReport) return null;

    return (
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-purple-500" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Weekly Learning Report
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                {weeklyReports.length > 1
                  ? 'Select a week with recorded activity to review your progress.'
                  : 'Previous weeks appear automatically once historical activity is saved.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="weekly-report-select" className="sr-only">
              Select week
            </label>
            <select
              id="weekly-report-select"
              value={activeWeekReport.weekKey}
              onChange={(e) => setSelectedWeekKey(e.target.value)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-800 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/40"
            >
              {weeklyReports.map((report) => (
                <option key={report.weekKey} value={report.weekKey}>
                  {report.weekLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Errors Recorded
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#7C3AED] dark:text-[#A78BFA]">
              {activeWeekReport.errorsRecorded}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Errors Solved
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
              {activeWeekReport.errorsSolved}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Practice Questions
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
              {activeWeekReport.practiceAttempted}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
              {activeWeekReport.practiceAccuracyPercent !== null
                ? `${activeWeekReport.practiceAccuracyPercent}% accuracy`
                : 'No attempts'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Arena Challenges
            </p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-purple-600 dark:text-[#8B5CF6]">
              {activeWeekReport.challengesCompleted}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
              Completed this week
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Most Active Language
            </p>
            <p className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
              {activeWeekReport.mostActiveLanguage}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Topics Practiced
            </p>
            {activeWeekReport.topicsPracticed.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                No Practice Studio or Debugging Arena topics recorded in this week.
              </p>
            ) : (
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeWeekReport.topicsPracticed.join(' · ')}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#06B6D4]" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Suggested Next Learning Goals
              </p>
            </div>
            <ul className="space-y-1.5">
              {activeWeekReport.suggestedNextGoals.map((goal, idx) => (
                <li
                  key={idx}
                  className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2 leading-relaxed"
                >
                  <span className="text-[#8B5CF6] font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  };

  if (stats.totalErrors === 0) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 p-2 shrink-0">
            <ProgressIllustration className="w-20 h-14" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Your Learning Progress
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Understand how you are improving as a programmer.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="progress" className="w-32 h-24 mb-3" />
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F8FAFC]">
            No Journal Errors Recorded Yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
            Your solving rate, language breakdown, error categories, and achievements are calculated strictly from real saved entries. Analyze or log an error to unlock full charts.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors active:scale-[0.99]"
            >
              <Bug className="w-4 h-4" />
              <span>Analyze an Error</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse {ERROR_LIBRARY.length} Library Errors</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Target className="w-4 h-4" />
              <span>Open Practice Studio</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('arena')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Terminal className="w-4 h-4" />
              <span>Open Debugging Arena</span>
            </button>
          </div>
        </div>

        {renderLearningProfileSection()}
        {renderLearningMemorySections()}
        {renderWeeklyReportSection()}

        {practiceStats.totalAttempted > 0 && (
          <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#8B5CF6]" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Practice Studio Performance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
              >
                Continue Practicing
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Questions Attempted
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                  {practiceStats.totalAttempted}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Correct Answers
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                  {practiceStats.correctCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Incorrect Answers
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-red-600 dark:text-[#EF4444]">
                  {practiceStats.incorrectCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Practice Accuracy
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                  {practiceStats.accuracyPercent}%
                </p>
              </div>
            </div>
          </section>
        )}

        {arenaStats.totalAttempts > 0 && (
          <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-500" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Debugging Arena Performance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('arena')}
                className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
              >
                Open Debugging Arena
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Challenges Completed
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                  {arenaStats.challengesCompleted}/{DEBUGGING_CHALLENGES.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Total Attempts
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                  {arenaStats.totalAttempts}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Success Rate
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                  {arenaStats.successRatePercent}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Hints Used
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-[#F59E0B]">
                  {arenaStats.totalHintsUsed}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 p-2 shrink-0">
            <ProgressIllustration className="w-20 h-14" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Your Learning Progress
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Understand how you are improving as a programmer.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums shrink-0">
          Reference library: {ERROR_LIBRARY.length} curated errors ·{' '}
          {unlockedCount}/{stats.achievements.length} achievements unlocked
        </p>
      </div>

      {/* 1. Core Summary Statistics (6 metrics) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Total Errors Recorded
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[#06B6D4]">
            {stats.totalErrors}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Total Solved Errors
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
            {stats.solvedErrors}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Total Unsolved Errors
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-amber-600 dark:text-[#F59E0B]">
            {stats.unsolvedErrors}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Solving Percentage
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-purple-600 dark:text-[#8B5CF6]">
            {stats.solveRatePercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
            {stats.currentStreakDays}{' '}
            {stats.currentStreakDays === 1 ? 'day' : 'days'} active streak
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Most-Used Language
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
            {stats.mostUsedLanguage}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Based on journal logs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Most Common Category
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC] truncate">
            {stats.mostCommonCategory}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Top mistake pattern
          </p>
        </div>
      </section>

      {/* Personal Learning Profile, Spaced Revision & Weekly Learning Report */}
      {renderLearningProfileSection()}
      {renderLearningMemorySections()}
      {renderWeeklyReportSection()}

      {/* 2. Solved vs Unsolved + 3. Language Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
            Solved vs Unsolved Errors
          </h3>
          <SolvedComparisonChart
            solved={stats.solvedErrors}
            unsolved={stats.unsolvedErrors}
          />
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
            Errors by Programming Language
          </h3>
          <LanguageDistributionChart
            data={stats.languageDistribution}
            total={stats.totalErrors}
          />
        </section>
      </div>

      {/* 4. Weekly Learning Activity + 5. Errors by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC] mb-4">
            Errors by Category
          </h3>
          <CategoryBreakdownChart
            data={stats.categoryBreakdown}
            total={stats.totalErrors}
          />
        </section>
      </div>

      {/* 6. Practice Studio Performance */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#8B5CF6]" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Practice Studio Performance
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Accuracy and topic mastery tracked from your Practice Studio attempts.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Open Practice Studio</span>
          </button>
        </div>

        {practiceStats.totalAttempted === 0 ? (
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-6 text-center">
            <p className="text-sm text-slate-600 dark:text-[#94A3B8]">
              No practice questions attempted yet. Start a session in Practice Studio to measure accuracy across your mistake topics.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Questions Attempted
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                  {practiceStats.totalAttempted}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Correct Answers
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                  {practiceStats.correctCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Incorrect Answers
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-red-600 dark:text-[#EF4444]">
                  {practiceStats.incorrectCount}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Practice Accuracy
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                  {practiceStats.accuracyPercent}%
                </p>
              </div>
            </div>

            {practiceStats.topicStats.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                  Topic-Wise Practice Accuracy
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {practiceStats.topicStats.map((t) => (
                    <div
                      key={`${t.language}::${t.topic}`}
                      className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-[#F8FAFC] truncate">
                        {t.language} · {t.topic}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-[#8B5CF6] dark:text-[#A78BFA] shrink-0">
                        {t.correct}/{t.attempted} ({t.accuracyPercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 7. Debugging Arena Performance */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-emerald-500" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Debugging Arena Performance
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Completion progress, success rate, and hint usage from Debugging Arena challenges.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('arena')}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Open Debugging Arena</span>
          </button>
        </div>

        {arenaStats.totalAttempts === 0 ? (
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-6 text-center">
            <p className="text-sm text-slate-600 dark:text-[#94A3B8]">
              No debugging challenges attempted yet. Solve your first challenge in Debugging Arena to track completion and topic mastery.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Challenges Completed
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                  {arenaStats.challengesCompleted}/{DEBUGGING_CHALLENGES.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Total Attempts
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                  {arenaStats.totalAttempts}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Success Rate
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                  {arenaStats.successRatePercent}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Hints Used
                </p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-[#F59E0B]">
                  {arenaStats.totalHintsUsed}
                </p>
              </div>
            </div>

            {arenaStats.topicStats.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                  Topic-Wise Debugging Success Rate
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {arenaStats.topicStats.map((t) => (
                    <div
                      key={`${t.language}::${t.topic}`}
                      className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <span className="text-xs font-medium text-slate-800 dark:text-[#F8FAFC] truncate">
                        {t.language} · {t.topic}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-[#10B981] shrink-0">
                        {t.solved}/{t.attempted} ({t.successRatePercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 8. Achievements */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Achievements
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
            {unlockedCount}/{stats.achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {stats.achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-lg border p-4 transition-colors ${
                ach.unlocked
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020]/60 opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {ach.title}
                </p>
                {ach.unlocked ? (
                  <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {ach.description}
              </p>
              <p
                className={`mt-3 text-xs font-mono tabular-nums ${
                  ach.unlocked
                    ? 'text-emerald-600 dark:text-[#10B981] font-medium'
                    : 'text-slate-500 dark:text-[#94A3B8]'
                }`}
              >
                {ach.unlocked ? 'Unlocked' : ach.progressLabel}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
