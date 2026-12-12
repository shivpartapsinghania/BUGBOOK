import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  Bug,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { EmptyStateIllustration } from '../components/BrandIllustrations';
import { CodeBlock } from '../components/CodeBlock';
import { LanguageBadge } from '../components/LanguageBadge';
import {
  PLANNED_LANGUAGES,
  SUPPORTED_LANGUAGE_NAMES,
} from '../languages/registry';
import {
  DifficultyLevel,
  ErrorCategory,
  ErrorKnowledgeItem,
  ProgrammingLanguage,
} from '../types/bugbook';
import { filterErrorLibrary } from '../utils/searchFilter';

interface ErrorLibraryPageProps {
  items: ErrorKnowledgeItem[];
  selectedError: ErrorKnowledgeItem | null;
  onSelectError: (item: ErrorKnowledgeItem | null) => void;
  onPracticeInAnalyzer: (item: ErrorKnowledgeItem) => void;
  onSaveToJournal: (item: ErrorKnowledgeItem) => void;
  onDeleteSavedError?: (id: string) => void;
  onToast: (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    description?: string
  ) => void;
}

const CATEGORIES: { value: ErrorCategory | 'All'; label: string }[] = [
  { value: 'All', label: 'All Categories' },
  { value: 'Syntax Errors', label: 'Syntax Error' },
  { value: 'Runtime Errors', label: 'Runtime Error' },
  { value: 'Compilation Errors', label: 'Compilation Error' },
  { value: 'Logical Errors', label: 'Logical Error' },
  { value: 'Type Errors', label: 'Type Error' },
];

const DIFFICULTIES: (DifficultyLevel | 'All')[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const ErrorLibraryPage: React.FC<ErrorLibraryPageProps> = ({
  items,
  selectedError,
  onSelectError,
  onPracticeInAnalyzer,
  onSaveToJournal,
  onDeleteSavedError,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState<ProgrammingLanguage | 'All'>('All');
  const [category, setCategory] = useState<ErrorCategory | 'All'>('All');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'All'>('All');
  const [topic, setTopic] = useState<string | 'All'>('All');
  const [errorType, setErrorType] = useState<string | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'curated' | 'saved'>('all');
  const [copiedDetailCode, setCopiedDetailCode] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scopedBaseItems = useMemo(
    () =>
      items.filter(
        (item) =>
          (language === 'All' || item.language === language) &&
          (category === 'All' || item.category === category)
      ),
    [items, language, category]
  );

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const item of scopedBaseItems) {
      if (item.topic) set.add(item.topic);
    }
    return Array.from(set).sort();
  }, [scopedBaseItems]);

  const availableErrorTypes = useMemo(() => {
    const set = new Set<string>();
    for (const item of scopedBaseItems) {
      if (item.errorType) set.add(item.errorType);
    }
    return Array.from(set).sort();
  }, [scopedBaseItems]);

  const savedCount = useMemo(
    () => items.filter((item) => item.isCustomSaved).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const base = filterErrorLibrary(items, {
      search,
      language,
      category,
      difficulty,
      topic,
      errorType,
    });
    if (sourceFilter === 'saved') {
      return base.filter((item) => Boolean(item.isCustomSaved));
    }
    if (sourceFilter === 'curated') {
      return base.filter((item) => !item.isCustomSaved);
    }
    return base;
  }, [items, search, language, category, difficulty, topic, errorType, sourceFilter]);

  const hasActiveFilters =
    search.trim() !== '' ||
    language !== 'All' ||
    category !== 'All' ||
    difficulty !== 'All' ||
    topic !== 'All' ||
    errorType !== 'All' ||
    sourceFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setLanguage('All');
    setCategory('All');
    setDifficulty('All');
    setTopic('All');
    setErrorType('All');
    setSourceFilter('all');
  };

  // Detail View
  if (selectedError) {
    const relatedErrors = selectedError.relatedErrorIds
      .map((id) => items.find((e) => e.id === id))
      .filter((e): e is ErrorKnowledgeItem => Boolean(e));

    const handleCopyCorrected = async () => {
      try {
        await navigator.clipboard.writeText(selectedError.correctedCode);
        setCopiedDetailCode(true);
        onToast('success', 'Corrected code copied to clipboard');
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          copyTimerRef.current = null;
          setCopiedDetailCode(false);
        }, 1800);
      } catch {
        onToast('error', 'Could not access clipboard');
      }
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectError(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Library</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyCorrected}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {copiedDetailCode ? (
                <Check className="w-4 h-4 text-emerald-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>Copy Code</span>
            </button>

            <button
              type="button"
              onClick={() => onPracticeInAnalyzer(selectedError)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-800 dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Bug className="w-4 h-4 text-[#06B6D4]" />
              <span>Practice in Analyzer</span>
            </button>

            <button
              type="button"
              onClick={() => onSaveToJournal(selectedError)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors active:scale-[0.99]"
            >
              <BookMarked className="w-4 h-4" />
              <span>Save to Journal</span>
            </button>

            {selectedError.isCustomSaved && onDeleteSavedError && (
              <button
                type="button"
                onClick={() => onDeleteSavedError(selectedError.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-red-500/30 text-red-600 dark:text-[#FB7185] hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Remove Saved</span>
              </button>
            )}
          </div>
        </div>

        <article className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 sm:p-8 space-y-7">
          {/* 1. Error Name & Metadata */}
          <div className="border-b border-slate-200 dark:border-[#24314F] pb-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              <LanguageBadge language={selectedError.language} />
              <span aria-hidden="true">·</span>
              <span>{selectedError.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedError.difficulty}</span>
              {selectedError.topic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Topic: {selectedError.topic}</span>
                </>
              )}
              {selectedError.errorType && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{selectedError.errorType}</span>
                </>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              {selectedError.name}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-[#94A3B8]">
              {selectedError.shortExplanation}
            </p>
          </div>

          {/* 2. Definition & 3. Simple Explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Definition
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {selectedError.definition}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Simple Explanation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {selectedError.simpleExplanation}
              </p>
            </div>
          </div>

          {/* 4. Why the Error Occurs & 5. Common Causes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Why This Error Occurs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {selectedError.learningTip}
              </p>
              <ol className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-[#94A3B8]">
                {selectedError.stepByStepSolution.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-xs font-semibold text-[#8B5CF6] dark:text-[#A78BFA] mt-0.5 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Common Causes
              </h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-[#94A3B8] list-disc pl-5">
                {selectedError.commonCauses.map((cause, idx) => (
                  <li key={idx}>{cause}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 6. Incorrect & 7. Corrected Code Examples */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <CodeBlock
              code={selectedError.incorrectCode}
              label="Incorrect Code Example"
              variant="incorrect"
              onCopySuccess={() => onToast('info', 'Incorrect example copied')}
            />
            <CodeBlock
              code={selectedError.correctedCode}
              label="Corrected Code Example"
              variant="corrected"
              onCopySuccess={() => onToast('success', 'Corrected code copied')}
            />
          </div>

          {/* 8. Prevention Tips & 9. Related Errors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-200 dark:border-[#24314F]">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Prevention Tips</span>
              </h3>
              <ul className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-[#94A3B8]">
                {selectedError.preventionTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                Related Errors
              </h3>
              {relatedErrors.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 dark:text-[#94A3B8]">
                  No related entries linked.
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {relatedErrors.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectError(rel)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-[#8B5CF6] dark:text-[#A78BFA] hover:border-[#8B5CF6]/60 transition-colors"
                    >
                      {rel.language} · {rel.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Catalog Grid View
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
          Programming Error Library
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
          Explore curated errors across {SUPPORTED_LANGUAGE_NAMES.length} supported languages—organized by category, topic, difficulty, and error type.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search error name, topic, or keyword..."
              aria-label="Search error library"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value as ProgrammingLanguage | 'All');
              setTopic('All');
              setErrorType('All');
            }}
            aria-label="Filter by language"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="All">All Languages ({SUPPORTED_LANGUAGE_NAMES.length})</option>
            {SUPPORTED_LANGUAGE_NAMES.map((langName) => (
              <option key={langName} value={langName}>
                {langName}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as ErrorCategory | 'All');
              setTopic('All');
              setErrorType('All');
            }}
            aria-label="Filter by category"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) =>
              setDifficulty(e.target.value as DifficultyLevel | 'All')
            }
            aria-label="Filter by difficulty"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Difficulty Levels' : d}
              </option>
            ))}
          </select>

          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Filter by topic"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="All">All Topics</option>
            {availableTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={errorType}
            onChange={(e) => setErrorType(e.target.value)}
            aria-label="Filter by error type"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="All">All Error Types</option>
            {availableErrorTypes.map((et) => (
              <option key={et} value={et}>
                {et}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', ...SUPPORTED_LANGUAGE_NAMES] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setLanguage(lang);
                  setTopic('All');
                  setErrorType('All');
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  language === lang
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-slate-100 dark:bg-[#0B1020] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {lang === 'All' ? 'All Languages' : lang}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#94A3B8]">
        <div className="flex flex-wrap items-center gap-3">
          <p className="tabular-nums">
            {savedCount === 0
              ? `Showing ${filteredItems.length} of ${items.length} curated errors`
              : `Showing ${filteredItems.length} of ${items.length} errors (${savedCount} saved)`}
          </p>
          {savedCount > 0 && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'curated', label: 'Curated Reference' },
                  { id: 'saved', label: `My Saved (${savedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    sourceFilter === tab.id
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <p>
          Planned languages (not yet active):{' '}
          {PLANNED_LANGUAGES.map((p) => p.displayName).join(', ')}
        </p>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="search" className="w-28 h-20 mb-3" />
          <p className="text-sm font-medium text-slate-800 dark:text-[#F8FAFC]">
            No errors match your current search or filter selection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 flex flex-col justify-between hover:border-[#8B5CF6]/50 hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                  <LanguageBadge language={item.language} />
                  <span aria-hidden="true">·</span>
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.difficulty}</span>
                  {item.isCustomSaved && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8B5CF6] dark:text-[#A78BFA]">
                        Saved
                      </span>
                    </>
                  )}
                </div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  {item.name}
                </h3>
                {(item.topic || item.errorType) && (
                  <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {[item.topic, item.errorType].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {item.shortExplanation}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#24314F] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectError(item)}
                  className="text-sm font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
                >
                  Learn More
                </button>
                <div className="flex items-center gap-3">
                  {item.isCustomSaved && onDeleteSavedError && (
                    <button
                      type="button"
                      onClick={() => onDeleteSavedError(item.id)}
                      aria-label={`Remove saved error ${item.name}`}
                      className="text-xs font-medium text-red-600 dark:text-[#FB7185] hover:underline"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSaveToJournal(item)}
                    className="text-xs font-medium text-slate-500 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Save to Journal
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
