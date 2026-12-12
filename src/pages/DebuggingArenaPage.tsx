import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  ArenaIllustration,
  EmptyStateIllustration,
} from '../components/BrandIllustrations';
import { CodeBlock } from '../components/CodeBlock';
import { DEBUGGING_CHALLENGES } from '../data/debuggingChallenges';
import {
  ArenaAttemptRecord,
  ArenaSummaryStats,
  ChallengeDifficulty,
  DebuggingChallenge,
  ProgrammingLanguage,
  ToastMessage,
} from '../types/bugbook';
import {
  ChallengeValidationResult,
  validateChallengeSolution,
} from '../utils/arenaValidator';
import { createUniqueId } from '../utils/id';

interface DebuggingArenaPageProps {
  arenaHistory: ArenaAttemptRecord[];
  arenaStats: ArenaSummaryStats;
  onRecordAttempt: (attempt: ArenaAttemptRecord) => void;
  onToast: (
    type: ToastMessage['type'],
    title: string,
    description?: string
  ) => void;
}

const CHALLENGE_TITLE_MAP = new Map(
  DEBUGGING_CHALLENGES.map((c) => [c.id, c.title])
);

export const DebuggingArenaPage: React.FC<DebuggingArenaPageProps> = ({
  arenaHistory,
  arenaStats,
  onRecordAttempt,
  onToast,
}) => {
  const [languageFilter, setLanguageFilter] = useState<
    ProgrammingLanguage | 'All'
  >('All');
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<
    ChallengeDifficulty | 'All'
  >('All');

  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    DEBUGGING_CHALLENGES[0].id
  );
  const [draftsByChallenge, setDraftsByChallenge] = useState<
    Record<string, string>
  >({});
  const [hintsShownByChallenge, setHintsShownByChallenge] = useState<
    Record<string, number>
  >({});
  const [validationResult, setValidationResult] =
    useState<ChallengeValidationResult | null>(null);
  const [validationError, setValidationError] = useState<string>('');

  const availableTopics = useMemo(() => {
    const base =
      languageFilter === 'All'
        ? DEBUGGING_CHALLENGES
        : DEBUGGING_CHALLENGES.filter((c) => c.language === languageFilter);
    return Array.from(new Set(base.map((c) => c.topic))).sort((a, b) =>
      a.localeCompare(b)
    );
  }, [languageFilter]);

  useEffect(() => {
    if (topicFilter !== 'All' && !availableTopics.includes(topicFilter)) {
      setTopicFilter('All');
    }
  }, [availableTopics, topicFilter]);

  const filteredChallenges = useMemo(() => {
    return DEBUGGING_CHALLENGES.filter((c) => {
      if (languageFilter !== 'All' && c.language !== languageFilter) {
        return false;
      }
      if (topicFilter !== 'All' && c.topic !== topicFilter) {
        return false;
      }
      if (difficultyFilter !== 'All' && c.difficulty !== difficultyFilter) {
        return false;
      }
      return true;
    });
  }, [languageFilter, topicFilter, difficultyFilter]);

  // Keep selectedChallengeId valid inside filteredChallenges when filters change
  useEffect(() => {
    if (
      filteredChallenges.length > 0 &&
      !filteredChallenges.some((c) => c.id === selectedChallengeId)
    ) {
      setSelectedChallengeId(filteredChallenges[0].id);
      setValidationResult(null);
      setValidationError('');
    }
  }, [filteredChallenges, selectedChallengeId]);

  const activeIndex = useMemo(
    () => filteredChallenges.findIndex((c) => c.id === selectedChallengeId),
    [filteredChallenges, selectedChallengeId]
  );

  const activeChallenge: DebuggingChallenge | null =
    activeIndex >= 0 ? filteredChallenges[activeIndex] : null;

  const editorCode = activeChallenge
    ? draftsByChallenge[activeChallenge.id] ?? activeChallenge.buggyCode
    : '';
  const hintsRevealed = activeChallenge
    ? hintsShownByChallenge[activeChallenge.id] ?? 0
    : 0;

  const selectChallenge = (id: string) => {
    setSelectedChallengeId(id);
    setValidationResult(null);
    setValidationError('');
  };

  const handleEditorChange = (value: string) => {
    if (!activeChallenge) return;
    setDraftsByChallenge((prev) => ({
      ...prev,
      [activeChallenge.id]: value,
    }));
    if (validationError) setValidationError('');
  };

  const handleResetCode = () => {
    if (!activeChallenge) return;
    setDraftsByChallenge((prev) => ({
      ...prev,
      [activeChallenge.id]: activeChallenge.buggyCode,
    }));
    setValidationResult(null);
    setValidationError('');
    onToast('info', 'Challenge code reset to original');
  };

  const handleShowHint = () => {
    if (!activeChallenge || hintsRevealed >= 3) return;
    setHintsShownByChallenge((prev) => ({
      ...prev,
      [activeChallenge.id]: hintsRevealed + 1,
    }));
  };

  const handleSubmitSolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChallenge) return;

    if (editorCode.trim().length === 0) {
      setValidationError('Please enter your corrected code before submitting.');
      return;
    }

    setValidationError('');
    const result = validateChallengeSolution(activeChallenge, editorCode);
    setValidationResult(result);

    const record: ArenaAttemptRecord = {
      id: createUniqueId('arena'),
      challengeId: activeChallenge.id,
      language: activeChallenge.language,
      topic: activeChallenge.topic,
      difficulty: activeChallenge.difficulty,
      solved: result.isCorrect,
      hintsUsed: hintsRevealed,
      submittedCode: editorCode,
      attemptedAt: new Date().toISOString(),
    };

    onRecordAttempt(record);
  };

  const handlePrevChallenge = () => {
    if (activeIndex > 0) {
      selectChallenge(filteredChallenges[activeIndex - 1].id);
    }
  };

  const handleNextChallenge = () => {
    if (activeIndex >= 0 && activeIndex + 1 < filteredChallenges.length) {
      selectChallenge(filteredChallenges[activeIndex + 1].id);
    }
  };

  const handleResetFilters = () => {
    setLanguageFilter('All');
    setTopicFilter('All');
    setDifficultyFilter('All');
  };

  const completionPct = Math.round(
    (arenaStats.challengesCompleted / DEBUGGING_CHALLENGES.length) * 100
  );

  const lineCount = editorCode ? editorCode.split('\n').length : 1;

  return (
    <div className="space-y-6">
      {/* Header & Progress Overview */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#06B6D4]/25 bg-[#06B6D4]/10 p-2 shrink-0">
            <ArenaIllustration className="w-20 h-14" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Debugging Arena
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Inspect buggy snippets, fix real programming mistakes, and verify solutions against curated checks.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums shrink-0">
          <span>
            Completed:{' '}
            <strong className="text-emerald-600 dark:text-[#10B981]">
              {arenaStats.challengesCompleted}/{DEBUGGING_CHALLENGES.length}
            </strong>
          </span>
          <span>
            Attempts:{' '}
            <strong className="text-slate-900 dark:text-[#F8FAFC]">
              {arenaStats.totalAttempts}
            </strong>
          </span>
          <span>
            Success Rate:{' '}
            <strong className="text-[#06B6D4]">
              {arenaStats.successRatePercent}%
            </strong>
          </span>
          <span>
            Hints Used:{' '}
            <strong className="text-amber-600 dark:text-[#F59E0B]">
              {arenaStats.totalHintsUsed}
            </strong>
          </span>
        </div>
      </div>

      {/* Challenge Completion Progress Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Challenge Completion Progress
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
            {arenaStats.challengesCompleted} of {DEBUGGING_CHALLENGES.length}{' '}
            solved ({completionPct}%)
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0B1020] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#10B981] transition-[width] duration-500 ease-out"
            style={{
              width: `${
                arenaStats.challengesCompleted > 0
                  ? Math.max(completionPct, 4)
                  : 0
              }%`,
            }}
          />
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Java', 'Python', 'JavaScript'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguageFilter(lang)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                languageFilter === lang
                  ? 'bg-[#8B5CF6] text-white'
                  : 'bg-slate-100 dark:bg-[#0B1020] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {lang === 'All' ? 'All Languages' : lang}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="arena-topic-filter"
              className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]"
            >
              Topic:
            </label>
            <select
              id="arena-topic-filter"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            >
              <option value="All">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="arena-difficulty-filter"
              className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]"
            >
              Difficulty:
            </label>
            <select
              id="arena-difficulty-filter"
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(
                  e.target.value as ChallengeDifficulty | 'All'
                )
              }
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Content: Challenge Selector + Workspace */}
      {filteredChallenges.length === 0 ? (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="search" className="w-28 h-20 mb-3" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
            No Challenges Match These Filters
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-[#94A3B8]">
            Try broadening your language, topic, or difficulty selection.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Challenge Catalog List */}
          <aside
            className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] overflow-hidden"
            aria-label="Challenge list"
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-[#24314F] flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Challenges
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
                {filteredChallenges.length} shown
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#24314F] max-h-[540px] overflow-y-auto">
              {filteredChallenges.map((challenge) => {
                const isSelected = challenge.id === activeChallenge?.id;
                const isCompleted =
                  arenaStats.completedChallengeIds.includes(challenge.id);
                return (
                  <button
                    key={challenge.id}
                    type="button"
                    onClick={() => selectChallenge(challenge.id)}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`w-full text-left px-4 py-3.5 transition-colors ${
                      isSelected
                        ? 'bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/15'
                        : 'hover:bg-slate-50 dark:hover:bg-[#1C2742]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                      <span className="truncate">
                        {challenge.language} · {challenge.topic} ·{' '}
                        {challenge.difficulty}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#10B981] font-medium shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Solved</span>
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-sm font-medium truncate ${
                        isSelected
                          ? 'text-blue-700 dark:text-[#F8FAFC]'
                          : 'text-slate-900 dark:text-[#F8FAFC]'
                      }`}
                    >
                      {challenge.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Challenge Workspace */}
          {activeChallenge && (
            <section className="xl:col-span-8 space-y-5">
              <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
                {/* Challenge Header & Prev/Next Controls */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-[#24314F] pb-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                        {activeChallenge.language}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeChallenge.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeChallenge.difficulty}</span>
                      {arenaStats.completedChallengeIds.includes(
                        activeChallenge.id
                      ) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#10B981] font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Completed</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                      {activeChallenge.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevChallenge}
                      disabled={activeIndex <= 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8] px-1">
                      {activeIndex + 1}/{filteredChallenges.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNextChallenge}
                      disabled={activeIndex >= filteredChallenges.length - 1}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Task Description & Expected Behavior */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                      Challenge Task
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeChallenge.description}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                      Expected Program Behavior
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {activeChallenge.expectedBehavior}
                    </p>
                  </div>
                </div>

                {/* Original Buggy Code & Editable Solution Editor */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                  <div className="flex flex-col">
                    <CodeBlock
                      code={activeChallenge.buggyCode}
                      label="Original Buggy Code"
                      variant="incorrect"
                      onCopySuccess={() =>
                        onToast('info', 'Original snippet copied')
                      }
                    />
                  </div>

                  <form
                    onSubmit={handleSubmitSolution}
                    className="flex flex-col rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-900 dark:bg-[#0B1020] overflow-hidden"
                  >
                    <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-slate-950/60 dark:bg-[#111827]/80">
                      <span className="text-xs font-medium text-[#06B6D4]">
                        Your Fix ({activeChallenge.language})
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400">
                        {lineCount} {lineCount === 1 ? 'line' : 'lines'}
                      </span>
                    </div>

                    <textarea
                      aria-label="Edit debugging challenge solution"
                      value={editorCode}
                      onChange={(e) => handleEditorChange(e.target.value)}
                      rows={Math.max(6, lineCount + 1)}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoCorrect="off"
                      className="flex-1 w-full bg-transparent p-3.5 font-mono text-[13px] leading-6 text-slate-100 placeholder:text-slate-500 focus:outline-none resize-y"
                      placeholder="Edit the code here to fix the bug..."
                    />

                    {validationError && (
                      <p
                        role="alert"
                        className="px-3.5 py-2 text-xs font-medium text-red-400 bg-red-500/10 border-t border-red-500/20"
                      >
                        {validationError}
                      </p>
                    )}

                    <div className="px-3.5 py-2.5 border-t border-slate-800 bg-slate-950/50 dark:bg-[#111827]/60 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleResetCode}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Code</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleShowHint}
                          disabled={hintsRevealed >= 3}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap tabular-nums"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>
                            {hintsRevealed >= 3
                              ? 'All Hints Shown (3/3)'
                              : `Show Hint (${hintsRevealed}/3)`}
                          </span>
                        </button>
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Submit Solution</span>
                      </button>
                    </div>
                  </form>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                  Validation notice: Submissions are checked safely using curated pattern rules and normalized solution matching rather than executing arbitrary code.
                </p>

                {/* Progressive Hints Panel */}
                {hintsRevealed > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-[#24314F]">
                    <p className="text-xs font-semibold text-amber-600 dark:text-[#F59E0B] tabular-nums">
                      Progressive Hints ({hintsRevealed}/3 used)
                    </p>
                    <div className="space-y-2">
                      {activeChallenge.hints
                        .slice(0, hintsRevealed)
                        .map((hint, idx) => (
                          <div
                            key={idx}
                            className="rounded-lg border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                          >
                            <span className="font-semibold text-amber-700 dark:text-[#F59E0B]">
                              Hint {idx + 1}:{' '}
                            </span>
                            {hint}
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Post-Submission Feedback Panel */}
                {validationResult && (
                  <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-[#24314F]">
                    <div
                      className={`rounded-lg border p-4 flex items-start gap-3 ${
                        validationResult.isCorrect
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : validationResult.confidence === 'uncertain'
                            ? 'border-amber-500/30 bg-amber-500/10'
                            : 'border-red-500/30 bg-red-500/10'
                      }`}
                    >
                      {validationResult.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#10B981] shrink-0 mt-0.5" />
                      ) : validationResult.confidence === 'uncertain' ? (
                        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-[#F59E0B] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-[#EF4444] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p
                          className={`font-display text-sm font-semibold ${
                            validationResult.isCorrect
                              ? 'text-emerald-700 dark:text-[#10B981]'
                              : validationResult.confidence === 'uncertain'
                                ? 'text-amber-700 dark:text-[#F59E0B]'
                                : 'text-red-700 dark:text-[#EF4444]'
                          }`}
                        >
                          {validationResult.statusTitle}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                          {validationResult.isCorrect
                            ? 'Your fix satisfies the curated debugging checks for this challenge.'
                            : 'Review the feedback below, update your fix, or compare with the reference solution.'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2">
                        <p className="text-xs font-semibold text-emerald-600 dark:text-[#10B981]">
                          What You Fixed Correctly
                        </p>
                        {validationResult.fixedCorrectly.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                            No expected fix checks passed yet.
                          </p>
                        ) : (
                          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                            {validationResult.fixedCorrectly.map((item, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2">
                        <p className="text-xs font-semibold text-amber-600 dark:text-[#F59E0B]">
                          What Still Needs Correction
                        </p>
                        {validationResult.stillNeedsCorrection.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                            All required debugging fixes are present.
                          </p>
                        ) : (
                          <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                            {validationResult.stillNeedsCorrection.map(
                              (item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <Wrench className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              )
                            )}
                          </ul>
                        )}
                      </div>
                    </div>

                    <CodeBlock
                      code={validationResult.referenceSolution}
                      label="Reference Solution"
                      variant="corrected"
                      onCopySuccess={() =>
                        onToast('info', 'Reference solution copied')
                      }
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Why the Original Code Failed
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {validationResult.explanation}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-[#F59E0B]">
                          <Lightbulb className="w-3.5 h-3.5" />
                          <span>Learning Tip</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {validationResult.learningTip}
                        </p>
                      </div>
                    </div>

                    {activeIndex < filteredChallenges.length - 1 && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleNextChallenge}
                          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                        >
                          <span>Next Challenge</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Topic-Wise Performance & Recent Challenge History */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Topic-Wise Debugging Performance
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Success rate and hint usage across attempted challenge topics.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
              {arenaStats.topicStats.length}{' '}
              {arenaStats.topicStats.length === 1 ? 'topic' : 'topics'}
            </span>
          </div>

          {arenaStats.topicStats.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Submit your first debugging challenge solution above to record topic-wise stats.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {arenaStats.topicStats.map((t) => (
                <div
                  key={`${t.language}::${t.topic}`}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800 dark:text-[#F8FAFC] truncate">
                      {t.language} · {t.topic}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#94A3B8] shrink-0">
                      {t.solved}/{t.attempted} solved ({t.successRatePercent}%) ·{' '}
                      {t.hintsUsed} {t.hintsUsed === 1 ? 'hint' : 'hints'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0B1020] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-[width] duration-500 ease-out"
                      style={{
                        width: `${
                          t.successRatePercent > 0
                            ? Math.max(t.successRatePercent, 4)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Recent Challenge History
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
              {arenaHistory.length} total
            </span>
          </div>

          {arenaHistory.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                No debugging submissions yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {arenaHistory.slice(0, 12).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectChallenge(item.challengeId)}
                  className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#8B5CF6]/45 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                      {CHALLENGE_TITLE_MAP.get(item.challengeId) ??
                        item.challengeId}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                      {item.language} · {item.topic} · {item.hintsUsed}{' '}
                      {item.hintsUsed === 1 ? 'hint' : 'hints'} ·{' '}
                      {new Date(item.attemptedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                      item.solved
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-red-600 dark:text-[#EF4444]'
                    }`}
                  >
                    {item.solved ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Solved</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Unsolved</span>
                      </>
                    )}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
