import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Film,
  GraduationCap,
  Target,
  XCircle,
} from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';
import { LEARNING_PATHS } from '../data/learningPaths';
import {
  CompletedQuizRecord,
  LessonItem,
  ProgrammingLanguage,
} from '../types/bugbook';

interface LearnPageProps {
  lessons: LessonItem[];
  selectedLesson: LessonItem | null;
  onSelectLesson: (lesson: LessonItem | null) => void;
  completedQuizzes: Record<string, CompletedQuizRecord>;
  onCompleteQuiz: (lessonId: string, score: number, total: number) => void;
  completedPathSteps?: string[];
  focusedPathLanguage?: ProgrammingLanguage | null;
  onClearFocusedPathLanguage?: () => void;
  onTogglePathStep?: (
    stepId: string,
    language: ProgrammingLanguage,
    topicTitle: string
  ) => void;
  onStartPracticeTopic?: (language: ProgrammingLanguage, topic: string) => void;
  onOpenLibraryErrorById?: (errorId: string) => void;
  onOpenExplainer?: () => void;
  onToast: (type: 'success' | 'info' | 'warning' | 'error', title: string) => void;
}

const LESSON_CATEGORIES: ('All' | LessonItem['category'])[] = [
  'All',
  'Java Fundamentals',
  'Python Fundamentals',
  'JavaScript Fundamentals',
  'Understanding Programming Errors',
  'Debugging Fundamentals',
];

export const LearnPage: React.FC<LearnPageProps> = ({
  lessons,
  selectedLesson,
  onSelectLesson,
  completedQuizzes,
  onCompleteQuiz,
  completedPathSteps = [],
  focusedPathLanguage,
  onClearFocusedPathLanguage,
  onTogglePathStep,
  onStartPracticeTopic,
  onOpenLibraryErrorById,
  onOpenExplainer,
  onToast,
}) => {
  const [viewMode, setViewMode] = useState<'lessons' | 'paths'>('lessons');
  const [selectedPathLanguage, setSelectedPathLanguage] =
    useState<ProgrammingLanguage>('Python');
  const [activeCategory, setActiveCategory] = useState<'All' | LessonItem['category']>('All');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedLessonId, setSubmittedLessonId] = useState<string | null>(null);

  useEffect(() => {
    if (focusedPathLanguage) {
      setViewMode('paths');
      setSelectedPathLanguage(focusedPathLanguage);
      onClearFocusedPathLanguage?.();
    }
  }, [focusedPathLanguage, onClearFocusedPathLanguage]);

  const openLesson = (lesson: LessonItem) => {
    setSelectedAnswers({});
    setSubmittedLessonId(null);
    onSelectLesson(lesson);
  };

  if (selectedLesson) {
    const quizQuestions = selectedLesson.quiz ?? [];
    const isSubmitted = submittedLessonId === selectedLesson.id;

    const handleSubmitQuiz = (e: React.FormEvent) => {
      e.preventDefault();
      if (quizQuestions.length === 0) return;

      const unanswered = quizQuestions.some((q) => selectedAnswers[q.id] === undefined);
      if (unanswered) {
        onToast('warning', 'Please answer all questions before submitting the quiz.');
        return;
      }

      const score = quizQuestions.reduce(
        (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
        0
      );
      setSubmittedLessonId(selectedLesson.id);
      onCompleteQuiz(selectedLesson.id, score, quizQuestions.length);
      onToast('success', `Quiz completed: ${score}/${quizQuestions.length} correct`);
    };

    const scoreCount = quizQuestions.reduce(
      (acc, q) => (selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => onSelectLesson(null)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Lessons</span>
        </button>

        <article className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 dark:border-[#24314F] pb-5">
            <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <span>{selectedLesson.category}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{selectedLesson.difficulty}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{selectedLesson.readingTimeMinutes} min read</span>
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              {selectedLesson.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]">
              {selectedLesson.shortDescription}
            </p>
          </div>

          <div className="space-y-6">
            {selectedLesson.sections.map((sec, idx) => (
              <div key={idx} className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {sec.heading}
                </h3>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {sec.body}
                </p>
                {sec.codeExample && (
                  <CodeBlock
                    code={sec.codeExample}
                    label={`${sec.codeLanguage ?? ''} Example`.trim()}
                    onCopySuccess={() => onToast('info', 'Example copied')}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-[#24314F]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
              Key Takeaways
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-[#94A3B8]">
              {selectedLesson.keyTakeaways.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* Practice Quiz */}
        {quizQuestions.length > 0 && (
          <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-[#24314F] pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Practice Quiz
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                  Test what you just learned and review explanations immediately.
                </p>
              </div>

              {isSubmitted && (
                <span className="text-sm font-semibold font-mono tabular-nums text-emerald-600 dark:text-[#10B981]">
                  Score: {scoreCount}/{quizQuestions.length}
                </span>
              )}
            </div>

            <form onSubmit={handleSubmitQuiz} className="space-y-6">
              {quizQuestions.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="space-y-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const checked = chosen === optIdx;
                        let optionBorder =
                          'border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020]';
                        if (isSubmitted) {
                          if (optIdx === q.correctIndex) {
                            optionBorder = 'border-emerald-500/50 bg-emerald-500/10';
                          } else if (checked && optIdx !== q.correctIndex) {
                            optionBorder = 'border-red-500/50 bg-red-500/10';
                          }
                        } else if (checked) {
                          optionBorder = 'border-[#8B5CF6] bg-[#8B5CF6]/10';
                        }

                        return (
                          <label
                            key={optIdx}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${optionBorder}`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={checked}
                              disabled={isSubmitted}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className="accent-[#8B5CF6]"
                            />
                            <span className="text-sm text-slate-800 dark:text-slate-200">
                              {opt}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {isSubmitted && (
                      <div
                        className={`flex items-start gap-2.5 p-3 rounded-lg text-xs leading-relaxed ${
                          isCorrect
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="flex items-center gap-3 pt-2">
                {!isSubmitted ? (
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                  >
                    Submit Quiz Answers
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnswers({});
                      setSubmittedLessonId(null);
                    }}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    Retake Quiz
                  </button>
                )}
              </div>
            </form>
          </section>
        )}
      </div>
    );
  }

  const filteredLessons =
    activeCategory === 'All'
      ? lessons
      : lessons.filter((l) => l.category === activeCategory);

  const activePath =
    LEARNING_PATHS.find((p) => p.language === selectedPathLanguage) ??
    LEARNING_PATHS[0];
  const completedInActivePath = activePath.steps.filter((s) =>
    completedPathSteps.includes(s.id)
  ).length;
  const pathProgressPct = Math.round(
    (completedInActivePath / Math.max(activePath.steps.length, 1)) * 100
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
            Learn Programming
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
            Short lessons, quizzes, and structured Beginner-to-Advanced tracks across 9 languages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {onOpenExplainer && (
            <button
              type="button"
              onClick={onOpenExplainer}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Watch Hinglish Explainer (50s)</span>
            </button>
          )}
        </div>
      </div>

      {/* View Mode Tabs */}
      <div
        className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30]"
        role="tablist"
        aria-label="Learn sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'lessons'}
          onClick={() => setViewMode('lessons')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            viewMode === 'lessons'
              ? 'bg-[#8B5CF6] text-white'
              : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Lessons &amp; Quizzes ({lessons.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === 'paths'}
          onClick={() => setViewMode('paths')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            viewMode === 'paths'
              ? 'bg-[#8B5CF6] text-white'
              : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Structured Learning Paths ({LEARNING_PATHS.length})</span>
        </button>
      </div>

      {viewMode === 'paths' ? (
        <section className="space-y-5">
          {/* Language Track Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {LEARNING_PATHS.map((path) => {
              const isSelected = path.language === activePath.language;
              const doneCount = path.steps.filter((s) =>
                completedPathSteps.includes(s.id)
              ).length;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => setSelectedPathLanguage(path.language)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                    isSelected
                      ? 'bg-[#8B5CF6] text-white'
                      : 'border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {path.language} ({doneCount}/{path.steps.length})
                </button>
              );
            })}
          </div>

          {/* Track Summary Header */}
          <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {activePath.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
                  {activePath.subtitle}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono text-sm font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
                  {completedInActivePath}/{activePath.steps.length} checkpoints ({pathProgressPct}%)
                </p>
              </div>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#0B1020] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#10B981] transition-[width] duration-300"
                style={{ width: `${pathProgressPct}%` }}
              />
            </div>
          </div>

          {/* Learning Path Steps */}
          <div className="space-y-4">
            {activePath.steps.map((step, index) => {
              const isCompleted = completedPathSteps.includes(step.id);
              return (
                <article
                  key={step.id}
                  className={`rounded-xl border p-6 space-y-4 transition-colors ${
                    isCompleted
                      ? 'border-emerald-500/40 bg-emerald-500/5 dark:bg-[#151D30]'
                      : 'border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-slate-500 dark:text-[#94A3B8] tabular-nums">
                        Step {index + 1} · {step.stage}
                      </p>
                      <h4 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        {step.title}
                      </h4>
                    </div>

                    {onTogglePathStep && (
                      <button
                        type="button"
                        onClick={() =>
                          onTogglePathStep(step.id, activePath.language, step.title)
                        }
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]/60'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {isCompleted ? 'Checkpoint Completed' : 'Mark Checkpoint Complete'}
                        </span>
                      </button>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {step.conceptSummary}
                  </p>

                  <CodeBlock
                    code={step.codeExample}
                    label={`${activePath.language} Example`}
                    onCopySuccess={() => onToast('info', 'Example code copied')}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3.5">
                      <p className="font-semibold text-amber-700 dark:text-amber-300">
                        Common Mistake to Watch
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                        {step.commonMistake}
                      </p>
                    </div>
                    <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3.5">
                      <p className="font-semibold text-cyan-700 dark:text-cyan-300">
                        Self-Check Prompt
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-[#94A3B8] leading-relaxed">
                        {step.checkpointPrompt}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {step.practiceTopic && onStartPracticeTopic && (
                      <button
                        type="button"
                        onClick={() =>
                          onStartPracticeTopic(activePath.language, step.practiceTopic!)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap"
                      >
                        <Target className="w-3.5 h-3.5" />
                        <span>Practice: {step.practiceTopic}</span>
                      </button>
                    )}

                    {step.relatedErrorId && onOpenLibraryErrorById && (
                      <button
                        type="button"
                        onClick={() => onOpenLibraryErrorById(step.relatedErrorId!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Inspect Related Error</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {LESSON_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#8B5CF6] text-white'
                      : 'border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Lesson Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredLessons.map((lesson) => {
              const quizResult = completedQuizzes[lesson.id];
              return (
                <div
                  key={lesson.id}
                  className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 flex flex-col justify-between hover:border-[#8B5CF6]/50 hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                      <span>{lesson.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{lesson.difficulty}</span>
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      {lesson.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                      {lesson.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#24314F] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{lesson.readingTimeMinutes} min read</span>
                      </span>
                      {quizResult && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#10B981] font-mono tabular-nums">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>
                            {quizResult.score}/{quizResult.total}
                          </span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openLesson(lesson)}
                      className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap"
                    >
                      Read Lesson
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
