import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Bug,
  CheckCircle2,
  Clock,
  Layers,
  Lightbulb,
  Repeat,
  Target,
} from 'lucide-react';
import {
  EmptyStateIllustration,
  PatternsIllustration,
} from '../components/BrandIllustrations';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppPage,
  JournalEntry,
  PracticeSummaryStats,
  ProgrammingLanguage,
} from '../types/bugbook';
import {
  analyzeMistakePatterns,
  TopicPatternSummary,
} from '../utils/mistakePatterns';
import { getAvailablePracticeTopics } from '../utils/practiceEngine';

interface MistakePatternsPageProps {
  entries: JournalEntry[];
  practiceStats?: PracticeSummaryStats;
  onNavigate: (page: AppPage) => void;
  onPracticeTopic?: (language: ProgrammingLanguage, topic: string) => void;
  onOpenInJournal: (entry: JournalEntry) => void;
  onToggleStatus: (id: string) => void;
}

export const MistakePatternsPage: React.FC<MistakePatternsPageProps> = ({
  entries,
  practiceStats,
  onNavigate,
  onPracticeTopic,
  onOpenInJournal,
  onToggleStatus,
}) => {
  const [languageFilter, setLanguageFilter] = useState<
    ProgrammingLanguage | 'All'
  >('All');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const filteredEntries = useMemo(
    () =>
      languageFilter === 'All'
        ? entries
        : entries.filter((e) => e.language === languageFilter),
    [entries, languageFilter]
  );

  const analysis = useMemo(
    () => analyzeMistakePatterns(filteredEntries),
    [filteredEntries]
  );

  const selectedTopic: TopicPatternSummary | null = useMemo(() => {
    if (!selectedTopicId) return null;
    return analysis.topics.find((t) => t.id === selectedTopicId) ?? null;
  }, [analysis.topics, selectedTopicId]);

  const availablePracticeTopics = useMemo(
    () => getAvailablePracticeTopics(),
    []
  );

  const getTopicPracticeStat = (
    language: ProgrammingLanguage,
    topic: string
  ) =>
    practiceStats?.topicStats.find(
      (t) => t.language === language && t.topic === topic
    );

  // Empty state when journal has zero entries overall
  if (entries.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            Mistake Pattern Detector
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Identify repeated programming mistakes by topic and receive focused study recommendations.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-12 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="patterns" className="w-32 h-24 mb-3" />
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F8FAFC]">
            No Mistake Patterns Detected Yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
            Pattern detection analyzes your saved Learning Journal records using rule-based topic classification. Save or analyze your first error to uncover recurring topics.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              <Bug className="w-4 h-4" />
              <span>Analyze an Error</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <BookMarked className="w-4 h-4" />
              <span>Open Learning Journal</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Topic-Wise Detail View
  if (selectedTopic) {
    const solvedPct =
      selectedTopic.totalCount > 0
        ? Math.round((selectedTopic.solvedCount / selectedTopic.totalCount) * 100)
        : 0;
    const topicPractice = getTopicPracticeStat(
      selectedTopic.language,
      selectedTopic.topic
    );
    const hasLanguagePractice = availablePracticeTopics.some(
      (t) => t.language === selectedTopic.language
    );
    const hasPracticeQuestions = availablePracticeTopics.some(
      (t) =>
        t.language === selectedTopic.language &&
        t.topic === selectedTopic.topic
    );

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedTopicId(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Patterns</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {onPracticeTopic && hasLanguagePractice && (
              <button
                type="button"
                onClick={() =>
                  onPracticeTopic(
                    selectedTopic.language,
                    hasPracticeQuestions ? selectedTopic.topic : 'All'
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <Target className="w-4 h-4" />
                <span>
                  {hasPracticeQuestions
                    ? 'Practice This Topic'
                    : `Practice ${selectedTopic.language}`}
                </span>
              </button>
            )}
            {!hasLanguagePractice && (
              <button
                type="button"
                onClick={() => onNavigate('library')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <Target className="w-4 h-4" />
                <span>Study {selectedTopic.language} Error Library</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <BookMarked className="w-4 h-4 text-[#8B5CF6]" />
              <span>Go to Learning Journal</span>
            </button>
          </div>
        </div>

        {/* Topic Summary Header */}
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                <span>{selectedTopic.language}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {selectedTopic.totalCount}{' '}
                  {selectedTopic.totalCount === 1 ? 'entry' : 'entries'}
                </span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span
                  className={
                    selectedTopic.trend === 'Improving'
                      ? 'text-emerald-600 dark:text-[#10B981]'
                      : selectedTopic.trend === 'Needs Focus'
                      ? 'text-amber-600 dark:text-[#F59E0B]'
                      : 'text-slate-500 dark:text-[#94A3B8]'
                  }
                >
                  Trend: {selectedTopic.trend}
                </span>
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                {selectedTopic.topic}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums">
              <div>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Solved</p>
                <p className="font-display text-xl font-bold text-emerald-600 dark:text-[#10B981]">
                  {selectedTopic.solvedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">Unsolved</p>
                <p className="font-display text-xl font-bold text-amber-600 dark:text-[#F59E0B]">
                  {selectedTopic.unsolvedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Resolution
                </p>
                <p className="font-display text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {solvedPct}%
                </p>
              </div>
              {topicPractice && (
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    Practice Accuracy
                  </p>
                  <p className="font-display text-xl font-bold text-[#8B5CF6] dark:text-[#A78BFA]">
                    {topicPractice.accuracyPercent}% ({topicPractice.correct}/
                    {topicPractice.attempted})
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Recorded Mistakes Under Topic */}
        <section className="space-y-4">
          {selectedTopic.entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-[#24314F] pb-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    <span>{entry.language}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{entry.category}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    {entry.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      entry.status === 'Solved'
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-amber-600 dark:text-[#F59E0B]'
                    }`}
                  >
                    {entry.status === 'Solved' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                    <span>{entry.status}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleStatus(entry.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {entry.status === 'Solved' ? 'Mark Unsolved' : 'Mark Solved'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenInJournal(entry)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                  >
                    <span>View in Journal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-sm">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Explanation
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-200">
                    {entry.explanation || entry.errorMessage || 'No explanation recorded.'}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Saved Solution
                  </h4>
                  <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-200">
                    {entry.solution || 'No solution recorded yet.'}
                  </p>
                </div>
              </div>

              {entry.personalNote && (
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-[#24314F] text-xs text-slate-600 dark:text-[#94A3B8]">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Personal Note:{' '}
                  </span>
                  {entry.personalNote}
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
    );
  }

  const maxTopicCount = Math.max(
    ...analysis.topics.map((t) => t.totalCount),
    1
  );

  return (
    <div className="space-y-6">
      {/* Header + Language Filter */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 p-2 shrink-0">
            <PatternsIllustration className="w-20 h-14" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Mistake Pattern Detector
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Rule-based topic analysis of your saved Learning Journal entries.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30]">
          {(['All', ...SUPPORTED_LANGUAGE_NAMES] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setLanguageFilter(lang);
                setSelectedTopicId(null);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                languageFilter === lang
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'All' ? 'All Languages' : lang}
            </button>
          ))}
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
            No {languageFilter} errors recorded in your Learning Journal yet.
          </p>
          <button
            type="button"
            onClick={() => setLanguageFilter('All')}
            className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Show All Languages
          </button>
        </div>
      ) : (
        <>
          {/* Repeated Mistake Insights */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Recorded vs Unique Patterns
              </p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                {analysis.totalAnalyzed} total / {analysis.uniquePatternCount} unique
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                {analysis.totalSolved} solved · {analysis.totalUnsolved} unsolved
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Highest-Error Topic
              </p>
              <p className="mt-2 font-display text-xl font-bold text-[#06B6D4] truncate">
                {analysis.topTopics[0]
                  ? `${analysis.topTopics[0].language}: ${analysis.topTopics[0].topic}`
                  : 'None'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                {analysis.topTopics[0]
                  ? `${analysis.topTopics[0].totalCount} ${
                      analysis.topTopics[0].totalCount === 1 ? 'entry' : 'entries'
                    } · ${analysis.topTopics[0].trend}`
                  : 'No data'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Most Repeated Category
              </p>
              <p className="mt-2 font-display text-xl font-bold text-purple-600 dark:text-[#8B5CF6] truncate">
                {analysis.mostRepeatedCategory?.category ?? 'None'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                {analysis.mostRepeatedCategory
                  ? `${analysis.mostRepeatedCategory.count} recorded · Top: ${analysis.topLanguage?.language ?? 'N/A'}`
                  : 'No data'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                Repeated Mistakes (2+ times)
              </p>
              <p className="mt-2 font-display text-3xl font-bold tabular-nums text-amber-600 dark:text-[#F59E0B]">
                {analysis.repeatedMistakes.length}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                Recurring error signatures
              </p>
            </div>
          </section>

          {/* Chart: Solved vs Unsolved by Topic + Recently Repeated Mistakes */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Topic Frequency & Solved/Unsolved Chart */}
            <section className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    Solved vs Unsolved Mistakes by Topic
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    Green indicates solved entries; amber indicates unsolved entries.
                  </p>
                </div>
                <span className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                  {analysis.topics.length} active{' '}
                  {analysis.topics.length === 1 ? 'topic' : 'topics'}
                </span>
              </div>

              <div className="space-y-4">
                {analysis.topics.slice(0, 8).map((t) => {
                  const totalWidthPct = Math.round(
                    (t.totalCount / maxTopicCount) * 100
                  );
                  const solvedSharePct =
                    t.totalCount > 0
                      ? Math.round((t.solvedCount / t.totalCount) * 100)
                      : 0;

                  return (
                    <div key={t.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <button
                          type="button"
                          onClick={() => setSelectedTopicId(t.id)}
                          className="font-medium text-slate-800 dark:text-[#F8FAFC] hover:text-[#7C3AED] dark:hover:text-[#A78BFA] text-left truncate"
                        >
                          {t.language} · {t.topic}
                        </button>
                        <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#94A3B8] shrink-0">
                          {t.solvedCount} solved / {t.unsolvedCount} unsolved ({t.totalCount})
                        </span>
                      </div>

                      <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
                        <div
                          className="h-full flex rounded-full overflow-hidden transition-[width] duration-500 ease-out"
                          style={{ width: `${Math.max(totalWidthPct, 6)}%` }}
                        >
                          {t.solvedCount > 0 && (
                            <div
                              className="h-full bg-[#10B981] transition-[width] duration-500 ease-out"
                              style={{ width: `${solvedSharePct}%` }}
                            />
                          )}
                          {t.unsolvedCount > 0 && (
                            <div
                              className="h-full bg-[#F59E0B] transition-[width] duration-500 ease-out"
                              style={{ width: `${100 - solvedSharePct}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recently Repeated Mistakes */}
            <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
              <div className="flex items-center gap-2 mb-4">
                <Repeat className="w-4.5 h-4.5 text-amber-500" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Recently Repeated Mistakes
                </h3>
              </div>

              {analysis.repeatedMistakes.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                    No repeated mistake signatures yet. When the same error occurs 2 or more times, it will be flagged here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {analysis.repeatedMistakes.slice(0, 5).map((rep) => (
                    <div
                      key={rep.key}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                          {rep.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                          {rep.language} · {rep.count} times ·{' '}
                          {rep.unsolvedCount > 0
                            ? `${rep.unsolvedCount} unsolved`
                            : 'all solved'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenInJournal(rep.latestEntry)}
                        className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline shrink-0"
                      >
                        Review
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Smart Learning Recommendations */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Learning Recommendations
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {analysis.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                      {rec.language ? `${rec.language} · ` : ''}
                      {rec.topic}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-[#F8FAFC]">
                      {rec.message}
                    </p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-slate-100 dark:border-[#24314F] text-xs text-[#8B5CF6] dark:text-[#A78BFA]">
                    {rec.actionHint}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Topic Cards Grid */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Mistakes by Topic
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Select any topic card to inspect every recorded error and saved solution.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {analysis.topics.map((topicItem) => {
                const solvePct = Math.round(
                  (topicItem.solvedCount / topicItem.totalCount) * 100
                );
                const topicPractice = getTopicPracticeStat(
                  topicItem.language,
                  topicItem.topic
                );
                return (
                  <button
                    key={topicItem.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topicItem.id)}
                    className="text-left rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 hover:border-[#8B5CF6]/50 transition-colors flex flex-col justify-between"
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
                        <span>{topicItem.language}</span>
                        <span className="font-mono tabular-nums">
                          {topicItem.totalCount}{' '}
                          {topicItem.totalCount === 1 ? 'error' : 'errors'} ·{' '}
                          <span
                            className={
                              topicItem.trend === 'Improving'
                                ? 'text-emerald-600 dark:text-[#10B981]'
                                : topicItem.trend === 'Needs Focus'
                                ? 'text-amber-600 dark:text-[#F59E0B]'
                                : ''
                            }
                          >
                            {topicItem.trend}
                          </span>
                        </span>
                      </div>
                      <h4 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {topicItem.topic}
                      </h4>
                      <div className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#10B981] transition-[width] duration-500 ease-out"
                          style={{
                            width: `${topicItem.solvedCount > 0 ? Math.max(solvePct, 6) : 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#24314F] w-full flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 dark:text-[#94A3B8] tabular-nums truncate">
                        {topicItem.solvedCount} solved · {topicItem.unsolvedCount} unsolved
                        {topicPractice
                          ? ` · Practice ${topicPractice.accuracyPercent}%`
                          : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#8B5CF6] dark:text-[#A78BFA] shrink-0">
                        <span>Inspect</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
