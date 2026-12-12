import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  Bug,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  History,
  Layers,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  EmptyStateIllustration,
  PracticeIllustration,
} from '../components/BrandIllustrations';
import { CodeBlock } from '../components/CodeBlock';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppPage,
  JournalEntry,
  PracticeAttemptRecord,
  PracticeMode,
  PracticeQuestionFormat,
  PracticeSummaryStats,
  ProgrammingLanguage,
  ToastMessage,
} from '../types/bugbook';
import {
  EvaluatedPracticeAnswer,
  evaluatePracticeAnswer,
  generatePracticeQuestions,
  getAvailablePracticeTopics,
  getAdaptivePracticeLevel,
} from '../utils/practiceEngine';
import { createUniqueId } from '../utils/id';

interface PracticePageProps {
  entries: JournalEntry[];
  practiceHistory: PracticeAttemptRecord[];
  practiceStats: PracticeSummaryStats;
  initialMode?: PracticeMode;
  initialLanguage?: ProgrammingLanguage | 'All';
  initialTopic?: string;
  onClearInitialSelection?: () => void;
  onRecordAttempt: (attempt: PracticeAttemptRecord) => void;
  onNavigate: (page: AppPage) => void;
  onToast: (
    type: ToastMessage['type'],
    title: string,
    description?: string
  ) => void;
}

const MODE_OPTIONS: {
  id: PracticeMode;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'recommended',
    label: 'Recommended Practice',
    description: 'Based on your recorded mistake patterns',
    icon: Sparkles,
  },
  {
    id: 'topic',
    label: 'Topic Practice',
    description: 'Focus on a specific language & topic',
    icon: Target,
  },
  {
    id: 'mixed',
    label: 'Mixed Practice',
    description: 'Balanced questions across all 9 languages',
    icon: Shuffle,
  },
  {
    id: 'revision',
    label: 'Revision Practice',
    description: 'Review topics you previously solved',
    icon: History,
  },
];

const FORMAT_LABELS: Record<PracticeQuestionFormat, string> = {
  'find-error': 'Find the Error',
  'predict-output': 'Predict the Output',
  'choose-correct': 'Choose Correct Code',
  'fill-missing': 'Fill Missing Code',
  'correct-mistake': 'Correct the Mistake',
};

const MODE_LABELS: Record<PracticeMode, string> = {
  recommended: 'Recommended',
  topic: 'Topic',
  mixed: 'Mixed',
  revision: 'Revision',
};

function createSessionId(): string {
  return createUniqueId('sess');
}

export const PracticePage: React.FC<PracticePageProps> = ({
  entries,
  practiceHistory,
  practiceStats,
  initialMode,
  initialLanguage,
  initialTopic,
  onClearInitialSelection,
  onRecordAttempt,
  onNavigate,
  onToast,
}) => {
  const [mode, setMode] = useState<PracticeMode>(initialMode ?? 'recommended');
  const [selectedLanguage, setSelectedLanguage] = useState<
    ProgrammingLanguage | 'All'
  >(initialLanguage ?? 'All');
  const [selectedTopic, setSelectedTopic] = useState<string>(
    initialTopic ?? 'All'
  );

  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [excludeIdsAtSessionStart, setExcludeIdsAtSessionStart] = useState<
    string[]
  >(() => Array.from(new Set(practiceHistory.map((h) => h.questionId))));
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null
  );
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');
  const [evaluation, setEvaluation] = useState<EvaluatedPracticeAnswer | null>(
    null
  );
  const [showSessionSummary, setShowSessionSummary] = useState<boolean>(false);
  const [sessionAttempts, setSessionAttempts] = useState<
    PracticeAttemptRecord[]
  >([]);

  const resetQuestionInputs = () => {
    setSelectedOptionIndex(null);
    setTextAnswer('');
    setValidationError('');
    setEvaluation(null);
  };

  const resetSessionState = () => {
    setSessionId(createSessionId());
    setExcludeIdsAtSessionStart(
      Array.from(new Set(practiceHistory.map((h) => h.questionId)))
    );
    setCurrentIndex(0);
    setShowSessionSummary(false);
    setSessionAttempts([]);
    resetQuestionInputs();
  };

  // Apply external navigation pre-selections (e.g., from Mistake Patterns "Practice This Topic")
  useEffect(() => {
    if (initialMode || initialLanguage || initialTopic) {
      if (initialMode) setMode(initialMode);
      if (initialLanguage) setSelectedLanguage(initialLanguage);
      if (initialTopic) setSelectedTopic(initialTopic);
      resetSessionState();
      onClearInitialSelection?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode, initialLanguage, initialTopic]);

  const availableTopics = useMemo(() => getAvailablePracticeTopics(), []);

  const filteredTopicOptions = useMemo(() => {
    const relevant =
      selectedLanguage === 'All'
        ? availableTopics
        : availableTopics.filter((t) => t.language === selectedLanguage);
    const uniqueNames = Array.from(new Set(relevant.map((t) => t.topic)));
    return uniqueNames.sort((a, b) => a.localeCompare(b));
  }, [availableTopics, selectedLanguage]);

  // Ensure selectedTopic remains valid when language changes
  useEffect(() => {
    if (
      selectedTopic !== 'All' &&
      !filteredTopicOptions.includes(selectedTopic)
    ) {
      setSelectedTopic('All');
    }
  }, [filteredTopicOptions, selectedTopic]);

  const generation = useMemo(
    () =>
      generatePracticeQuestions({
        mode,
        entries,
        selectedLanguage,
        selectedTopic,
        excludeQuestionIds: excludeIdsAtSessionStart,
        practiceHistory,
      }),
    [mode, entries, selectedLanguage, selectedTopic, excludeIdsAtSessionStart, practiceHistory]
  );

  const questions = generation.questions;
  const adaptiveLevel = useMemo(
    () => getAdaptivePracticeLevel(practiceHistory, selectedLanguage, selectedTopic),
    [practiceHistory, selectedLanguage, selectedTopic]
  );
  const activeQuestion =
    questions.length > 0 && currentIndex < questions.length
      ? questions[currentIndex]
      : null;

  const handleSelectMode = (nextMode: PracticeMode) => {
    setMode(nextMode);
    resetSessionState();
  };

  const handleLanguageChange = (nextLang: ProgrammingLanguage | 'All') => {
    setSelectedLanguage(nextLang);
    setSelectedTopic('All');
    resetSessionState();
  };

  const handleTopicChange = (nextTopic: string) => {
    setSelectedTopic(nextTopic);
    resetSessionState();
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || evaluation) return;

    const isMultipleChoice = Boolean(
      activeQuestion.options && activeQuestion.options.length > 0
    );

    if (isMultipleChoice) {
      if (selectedOptionIndex === null) {
        setValidationError('Please select an answer option before submitting.');
        return;
      }
    } else if (textAnswer.trim().length === 0) {
      setValidationError('Please enter your answer before submitting.');
      return;
    }

    setValidationError('');

    const result = evaluatePracticeAnswer(activeQuestion, {
      selectedOptionIndex,
      textAnswer,
    });
    setEvaluation(result);

    const attemptRecord: PracticeAttemptRecord = {
      id: createUniqueId('att'),
      sessionId,
      questionId: activeQuestion.id,
      language: activeQuestion.language,
      topic: activeQuestion.topic,
      mode,
      isCorrect: result.isCorrect,
      attemptedAt: new Date().toISOString(),
    };

    onRecordAttempt(attemptRecord);

    setSessionAttempts((prev) => {
      const idx = prev.findIndex((a) => a.questionId === activeQuestion.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = attemptRecord;
        return next;
      }
      return [...prev, attemptRecord];
    });
  };

  const handleTryAgain = () => {
    resetQuestionInputs();
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      resetQuestionInputs();
    } else {
      setShowSessionSummary(true);
    }
  };

  const sessionStats = useMemo(() => {
    const attempted = sessionAttempts.length;
    const correct = sessionAttempts.filter((a) => a.isCorrect).length;
    const incorrect = attempted - correct;
    const accuracy =
      attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const byTopicMap = new Map<
      string,
      { language: ProgrammingLanguage; topic: string; attempted: number; correct: number }
    >();
    for (const att of sessionAttempts) {
      const key = `${att.language}::${att.topic}`;
      const existing = byTopicMap.get(key);
      if (existing) {
        existing.attempted += 1;
        if (att.isCorrect) existing.correct += 1;
      } else {
        byTopicMap.set(key, {
          language: att.language,
          topic: att.topic,
          attempted: 1,
          correct: att.isCorrect ? 1 : 0,
        });
      }
    }
    const byTopic = Array.from(byTopicMap.values()).map((item) => ({
      ...item,
      accuracy: Math.round((item.correct / item.attempted) * 100),
    }));

    return { attempted, correct, incorrect, accuracy, byTopic };
  }, [sessionAttempts]);

  const isMultipleChoice = Boolean(
    activeQuestion?.options && activeQuestion.options.length > 0
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 p-2 shrink-0">
            <PracticeIllustration className="w-20 h-14" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              Practice Studio
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Reinforce programming concepts with targeted practice generated from your Learning Journal and Mistake Patterns.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums shrink-0">
          <span>
            Attempted:{' '}
            <strong className="text-slate-900 dark:text-[#F8FAFC]">
              {practiceStats.totalAttempted}
            </strong>
          </span>
          <span>
            Accuracy:{' '}
            <strong className="text-[#8B5CF6] dark:text-[#A78BFA]">
              {practiceStats.accuracyPercent}%
            </strong>
          </span>
        </div>
      </div>

      {/* Mode Selector Grid */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
        aria-label="Practice modes"
      >
        {MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = mode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelectMode(option.id)}
              aria-pressed={active}
              className={`text-left rounded-xl border p-4 transition-all ${
                active
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/15 dark:border-[#8B5CF6]'
                  : 'border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] hover:border-[#8B5CF6]/40'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    active
                      ? 'text-[#8B5CF6] dark:text-[#A78BFA]'
                      : 'text-slate-500 dark:text-[#94A3B8]'
                  }`}
                />
                <span
                  className={`font-display text-sm font-semibold ${
                    active
                      ? 'text-[#7C3AED] dark:text-[#F8FAFC]'
                      : 'text-slate-900 dark:text-[#F8FAFC]'
                  }`}
                >
                  {option.label}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                {option.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* Topic Mode Filters */}
      {mode === 'topic' && (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-[#94A3B8] mr-1.5">
              Language:
            </span>
            {(['All', ...SUPPORTED_LANGUAGE_NAMES] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  selectedLanguage === lang
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-slate-100 dark:bg-[#0B1020] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'All' ? 'All Languages' : lang}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="practice-topic-select"
              className="text-xs font-medium text-slate-500 dark:text-[#94A3B8] shrink-0"
            >
              Topic:
            </label>
            <select
              id="practice-topic-select"
              value={selectedTopic}
              onChange={(e) => handleTopicChange(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]"
            >
              <option value="All">All Topics</option>
              {filteredTopicOptions.map((topicName) => (
                <option key={topicName} value={topicName}>
                  {topicName}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {/* Context Banner for Active Generation */}
      {!generation.insufficientData && !showSessionSummary && (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-[#94A3B8]">
            <Layers className="w-4 h-4 text-[#8B5CF6] shrink-0" />
            <span>{generation.reasonSummary}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-700 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5" /> Adaptive level: {adaptiveLevel.level}
            {adaptiveLevel.accuracy !== null ? ` · ${adaptiveLevel.accuracy}% recent accuracy` : ' · Starting level'}
          </span>

          {sessionAttempts.length > 0 && (
            <button
              type="button"
              onClick={() => setShowSessionSummary(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline shrink-0"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Finish Session ({sessionAttempts.length} answered)</span>
            </button>
          )}
        </div>
      )}

      {/* Main Workspace: Empty State OR Session Summary OR Active Question */}
      {generation.insufficientData ? (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="practice" className="w-32 h-24 mb-3" />
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {mode === 'revision'
              ? 'No Solved Mistakes Available for Revision'
              : 'Personalized Practice Needs Recorded Mistakes'}
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-lg mx-auto leading-relaxed">
            {generation.emptyStateMessage}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleSelectMode('topic')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              <Target className="w-4 h-4" />
              <span>Try Topic Practice</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('mixed')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              <span>Try Mixed Practice</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(mode === 'revision' ? 'journal' : 'analyzer')
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mode === 'revision' ? (
                <>
                  <BookMarked className="w-4 h-4" />
                  <span>Open Learning Journal</span>
                </>
              ) : (
                <>
                  <Bug className="w-4 h-4" />
                  <span>Analyze an Error</span>
                </>
              )}
            </button>
          </div>
        </section>
      ) : showSessionSummary ? (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-[#24314F] pb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-[#10B981] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                  Practice Session Complete
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Mode: {MODE_LABELS[mode]} Practice
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={resetSessionState}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Start New Session</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('mixed')}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Switch Mode
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Questions Answered
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
                {sessionStats.attempted}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Correct Answers
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
                {sessionStats.correct}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Incorrect Answers
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-red-600 dark:text-[#EF4444]">
                {sessionStats.incorrect}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Session Accuracy
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                {sessionStats.accuracy}%
              </p>
            </div>
          </div>

          {sessionStats.byTopic.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Session Topic Breakdown
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sessionStats.byTopic.map((item) => (
                  <div
                    key={`${item.language}-${item.topic}`}
                    className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                        {item.language}
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                        {item.topic}
                      </p>
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#8B5CF6] dark:text-[#A78BFA] shrink-0">
                      {item.correct}/{item.attempted} ({item.accuracy}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : activeQuestion ? (
        <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
          {/* Question Metadata Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#24314F] pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#94A3B8]">
              <span className="font-semibold text-[#8B5CF6] dark:text-[#A78BFA]">
                {activeQuestion.language}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {activeQuestion.topic}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeQuestion.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span>{FORMAT_LABELS[activeQuestion.format]}</span>
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#0B1020] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] transition-[width] duration-500 ease-out"
              style={{
                width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%`,
              }}
            />
          </div>

          {/* Question Prompt & Learning Objective */}
          <div className="space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] leading-snug">
              {activeQuestion.question}
            </h3>
            {activeQuestion.learningObjective && (
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Learning Objective:{' '}
                </span>
                {activeQuestion.learningObjective}
              </p>
            )}
          </div>

          {/* Code Snippet */}
          {activeQuestion.codeSnippet && (
            <CodeBlock
              code={activeQuestion.codeSnippet}
              label={`${activeQuestion.language} Snippet`}
              onCopySuccess={() => onToast('info', 'Code copied to clipboard')}
            />
          )}

          {/* Answer Form */}
          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            {isMultipleChoice && activeQuestion.options ? (
              <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
                {activeQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOptionIndex === idx;
                  const isRevealedCorrect =
                    evaluation !== null &&
                    idx === activeQuestion.correctOptionIndex;
                  const isRevealedWrongChoice =
                    evaluation !== null &&
                    isSelected &&
                    idx !== activeQuestion.correctOptionIndex;

                  let optionStyle =
                    'border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] hover:border-[#8B5CF6]/50';
                  if (isRevealedCorrect) {
                    optionStyle =
                      'border-[#10B981] bg-[#10B981]/10 text-emerald-900 dark:text-emerald-200';
                  } else if (isRevealedWrongChoice) {
                    optionStyle =
                      'border-[#F43F5E] bg-[#F43F5E]/10 text-red-900 dark:text-red-200';
                  } else if (isSelected) {
                    optionStyle =
                      'border-[#8B5CF6] bg-[#8B5CF6]/10 dark:bg-[#8B5CF6]/15';
                  }

                  return (
                    <label
                      key={idx}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                        evaluation ? 'cursor-default' : 'cursor-pointer'
                      } ${optionStyle}`}
                    >
                      <input
                        type="radio"
                        name={`practice-q-${activeQuestion.id}`}
                        checked={isSelected}
                        disabled={evaluation !== null}
                        onChange={() => {
                          setSelectedOptionIndex(idx);
                          setValidationError('');
                        }}
                        className="mt-1 accent-[#8B5CF6]"
                      />
                      <span className="text-sm font-mono leading-relaxed text-slate-800 dark:text-slate-100 break-words">
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor="practice-text-answer"
                  className="block text-xs font-medium text-slate-600 dark:text-[#94A3B8]"
                >
                  Your Answer ({FORMAT_LABELS[activeQuestion.format]})
                </label>
                {activeQuestion.format === 'correct-mistake' ? (
                  <textarea
                    id="practice-text-answer"
                    rows={3}
                    value={textAnswer}
                    disabled={evaluation !== null}
                    onChange={(e) => {
                      setTextAnswer(e.target.value);
                      setValidationError('');
                    }}
                    placeholder={
                      activeQuestion.inputPlaceholder ??
                      'Type the corrected line of code...'
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] disabled:opacity-80"
                  />
                ) : (
                  <input
                    id="practice-text-answer"
                    type="text"
                    value={textAnswer}
                    disabled={evaluation !== null}
                    onChange={(e) => {
                      setTextAnswer(e.target.value);
                      setValidationError('');
                    }}
                    placeholder={
                      activeQuestion.inputPlaceholder ??
                      'Fill in the missing code token or expression...'
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] disabled:opacity-80"
                  />
                )}
              </div>
            )}

            {validationError && (
              <p
                role="alert"
                className="text-xs font-medium text-red-600 dark:text-[#EF4444]"
              >
                {validationError}
              </p>
            )}

            {!evaluation && (
              <div className="flex items-center justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Submit Answer</span>
                </button>
              </div>
            )}
          </form>

          {/* Post-Submission Evaluation Feedback (Never shown before submission) */}
          {evaluation && (
            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-[#24314F]">
              <div
                className={`rounded-lg border p-4 flex items-start gap-3 ${
                  evaluation.isCorrect
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-red-500/30 bg-red-500/10'
                }`}
              >
                {evaluation.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-[#10B981] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 dark:text-[#EF4444] shrink-0 mt-0.5" />
                )}
                <div>
                  <p
                    className={`font-display text-sm font-semibold ${
                      evaluation.isCorrect
                        ? 'text-emerald-700 dark:text-[#10B981]'
                        : 'text-red-700 dark:text-[#EF4444]'
                    }`}
                  >
                    {evaluation.isCorrect
                      ? 'Correct! Well done.'
                      : 'Not quite right.'}
                  </p>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-200">
                    <span className="font-semibold">Correct Answer: </span>
                    <code className="font-mono bg-slate-900/5 dark:bg-white/10 px-1.5 py-0.5 rounded">
                      {evaluation.correctAnswerDisplay}
                    </code>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Simple Explanation
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {evaluation.explanation}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4">
                  <p className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Why the Incorrect Answer Is Wrong
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {evaluation.wrongReason}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  <strong className="font-semibold">Related Concept:</strong>{' '}
                  {evaluation.relatedConcept}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleTryAgain}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                >
                  <span>
                    {currentIndex + 1 < questions.length
                      ? 'Next Question'
                      : 'View Session Summary'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      ) : null}

      {/* Overall Practice Performance & History */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Overall Practice Performance
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Topic-wise accuracy across all saved practice attempts.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs tabular-nums">
              <span className="text-emerald-600 dark:text-[#10B981] font-medium">
                {practiceStats.correctCount} correct
              </span>
              <span className="text-red-600 dark:text-[#EF4444] font-medium">
                {practiceStats.incorrectCount} incorrect
              </span>
            </div>
          </div>

          {practiceStats.topicStats.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                Submit your first answer above to start tracking topic-wise practice accuracy.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {practiceStats.topicStats.map((t) => (
                <div
                  key={`${t.language}::${t.topic}`}
                  className="space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800 dark:text-[#F8FAFC] truncate">
                      {t.language} · {t.topic}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-[#94A3B8] shrink-0">
                      {t.correct}/{t.attempted} ({t.accuracyPercent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#0B1020] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] transition-[width] duration-500 ease-out"
                      style={{
                        width: `${t.accuracyPercent > 0 ? Math.max(t.accuracyPercent, 4) : 0}%`,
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
              Recent Practice History
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
              {practiceHistory.length} total
            </span>
          </div>

          {practiceHistory.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-[#94A3B8]">
                No practice attempts recorded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {practiceHistory.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                      {item.language} · {item.topic}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                      {MODE_LABELS[item.mode]} ·{' '}
                      {new Date(item.attemptedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                      item.isCorrect
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-red-600 dark:text-[#EF4444]'
                    }`}
                  >
                    {item.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
