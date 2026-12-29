import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookmarkPlus,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  Eraser,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Repeat,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { AnalyzerIllustration } from '../components/BrandIllustrations';
import { CodeBlock } from '../components/CodeBlock';
import { LanguageBadge, LanguageSelector } from '../components/LanguageBadge';
import {
  getLanguageDefinition,
  inferLanguageFromInput,
  SUPPORTED_LANGUAGE_NAMES,
} from '../languages/registry';
import {
  AnalysisResult,
  ErrorKnowledgeItem,
  ExplanationDepth,
  JournalEntry,
  ProgrammingLanguage,
} from '../types/bugbook';
import { buildBeginnerCodeExplanation } from '../utils/codeExplainer';
import {
  analyzeErrorInput,
  isSupportedLanguage,
} from '../utils/errorMatcher';
import { generateSuggestedCodeFix } from '../utils/suggestedCodeFix';

function getCategoryDistinctionText(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('syntax')) {
    return 'Syntax Error: Your program breaks the language grammar rules, so parsing fails before the program can start running.';
  }
  if (lower.includes('compilation') || lower.includes('compile')) {
    return 'Compilation Error: The code parsed, but the compiler rejected a type, declaration, borrow, or missing symbol before building an executable.';
  }
  if (lower.includes('type')) {
    return 'Type Error: An operation or function received a value of an incompatible data type.';
  }
  if (lower.includes('logic')) {
    return 'Logical Error: The code compiles and runs without crashing, yet produces the wrong result because of flawed conditions, bounds, or state updates.';
  }
  return 'Runtime Error: The code passed syntax/compilation checks and started running, then crashed when executing a failing operation (such as null access, bounds overflow, or division by zero).';
}

interface ErrorAnalyzerPageProps {
  defaultLanguage: ProgrammingLanguage;
  prefillError?: ErrorKnowledgeItem | null;
  journalEntries?: JournalEntry[];
  onClearPrefill?: () => void;
  onSaveToJournal: (prefill: {
    language: ProgrammingLanguage;
    title: string;
    category: string;
    errorMessage: string;
    codeSnippet: string;
    explanation: string;
    solution: string;
  }) => void;
  onSaveToLibrary?: (
    item: Omit<ErrorKnowledgeItem, 'id' | 'isCustomSaved' | 'savedAt'>
  ) => void;
  onSaveToRevision?: (candidate: {
    title: string;
    language: ProgrammingLanguage;
    category: string;
    notes?: string;
    sourceErrorId?: string;
  }) => void;
  onOpenJournalEntry?: (entry: JournalEntry) => void;
  onPracticeSuggested?: (
    language: ProgrammingLanguage,
    topic: string
  ) => void;
  onOpenLibraryError: (item: ErrorKnowledgeItem) => void;
  onBrowseLibrary: () => void;
  onToast: (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    description?: string
  ) => void;
}

export const ErrorAnalyzerPage: React.FC<ErrorAnalyzerPageProps> = ({
  defaultLanguage,
  prefillError,
  journalEntries = [],
  onClearPrefill,
  onSaveToJournal,
  onSaveToLibrary,
  onSaveToRevision,
  onOpenJournalEntry,
  onPracticeSuggested,
  onOpenLibraryError,
  onBrowseLibrary,
  onToast,
}) => {
  const [language, setLanguage] = useState<ProgrammingLanguage>(
    isSupportedLanguage(defaultLanguage) ? defaultLanguage : 'Python'
  );
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [lineNumber, setLineNumber] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAiReviewing, setIsAiReviewing] = useState(false);
  const [aiReview, setAiReview] = useState('');
  const [aiReviewProvider, setAiReviewProvider] = useState('');
  const [aiReviewError, setAiReviewError] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copiedUserCode, setCopiedUserCode] = useState(false);
  const [copiedExplanation, setCopiedExplanation] = useState(false);
  const [copiedCorrectedCode, setCopiedCorrectedCode] = useState(false);
  const [validationWarning, setValidationWarning] = useState('');
  const [showCanonicalExample, setShowCanonicalExample] = useState(false);
  const [dismissedAutoSuggest, setDismissedAutoSuggest] = useState(false);
  const [explanationDepth, setExplanationDepth] =
    useState<ExplanationDepth>('Beginner');
  const analysisTimerRef = useRef<number | null>(null);
  const copyTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      if (analysisTimerRef.current !== null) {
        window.clearTimeout(analysisTimerRef.current);
      }
      for (const timerId of copyTimersRef.current) {
        window.clearTimeout(timerId);
      }
      copyTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (prefillError) {
      const targetLang = isSupportedLanguage(prefillError.language)
        ? prefillError.language
        : 'Python';
      setLanguage(targetLang);
      setCode(prefillError.incorrectCode);
      setErrorMessage(prefillError.name);
      setLineNumber('');
      setValidationWarning('');
      setShowCanonicalExample(false);
      setDismissedAutoSuggest(false);
      const immediate = analyzeErrorInput({
        language: targetLang,
        code: prefillError.incorrectCode,
        errorMessage: prefillError.name,
      });
      setResult(immediate);
      onClearPrefill?.();
    }
  }, [prefillError, onClearPrefill]);

  const autoSuggestion = useMemo(() => {
    if (dismissedAutoSuggest) return null;
    if (!errorMessage.trim() && !code.trim()) return null;
    return inferLanguageFromInput({
      errorMessage,
      code,
      currentLanguage: language,
    });
  }, [code, dismissedAutoSuggest, errorMessage, language]);

  const suggestedCodeFix = useMemo(
    () => result ? generateSuggestedCodeFix(result, code) : null,
    [result, code]
  );

  const quickExampleLanguages: readonly ProgrammingLanguage[] =
    SUPPORTED_LANGUAGE_NAMES;

  const runAnalysis = (
    targetLang: ProgrammingLanguage,
    targetCode: string,
    targetMsg: string,
    targetLine: string
  ) => {
    if (!isSupportedLanguage(targetLang)) {
      setValidationWarning('Please select a currently supported language to analyze.');
      return;
    }

    if (!targetMsg.trim() && !targetCode.trim()) {
      setValidationWarning(
        'Paste your code or an error message before starting an analysis.'
      );
      return;
    }

    if (analysisTimerRef.current !== null) {
      window.clearTimeout(analysisTimerRef.current);
      analysisTimerRef.current = null;
    }

    setValidationWarning('');
    setIsAnalyzing(true);
    setResult(null);
    setAiReview('');
    setAiReviewProvider('');
    setAiReviewError('');
    setShowCanonicalExample(false);

    analysisTimerRef.current = window.setTimeout(() => {
      analysisTimerRef.current = null;
      try {
        const analysis = analyzeErrorInput({
          language: targetLang,
          code: targetCode,
          errorMessage: targetMsg,
          lineNumber: targetLine,
        });
        setResult(analysis);
      } catch {
        setValidationWarning(
          'Unable to process the submitted text. Please check your input and try again.'
        );
      } finally {
        setIsAnalyzing(false);
      }
    }, 240);
  };

  const handleAnalyzeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(language, code, errorMessage, lineNumber);
  };

  const handleAiCodeReview = async () => {
    if (!code.trim()) {
      setAiReviewError('Paste code before requesting an AI review.');
      return;
    }
    setIsAiReviewing(true);
    setAiReview('');
    setAiReviewError('');
    setAiReviewProvider('');
    try {
      const response = await fetch('/api/ai/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, code }),
      });
      const payload = await response.json() as { review?: string; provider?: string; error?: string };
      if (!response.ok || !payload.review) {
        throw new Error(payload.error || `AI review failed (HTTP ${response.status}).`);
      }
      setAiReview(payload.review);
      setAiReviewProvider(payload.provider || 'Configured AI provider');
    } catch (error) {
      setAiReviewError(error instanceof Error ? error.message : 'AI review is currently unavailable.');
    } finally {
      setIsAiReviewing(false);
    }
  };

  const handleReset = () => {
    if (analysisTimerRef.current !== null) {
      window.clearTimeout(analysisTimerRef.current);
      analysisTimerRef.current = null;
    }
    setIsAnalyzing(false);
    setCode('');
    setErrorMessage('');
    setLineNumber('');
    setResult(null);
    setAiReview('');
    setAiReviewProvider('');
    setAiReviewError('');
    setValidationWarning('');
    setShowCanonicalExample(false);
    setDismissedAutoSuggest(false);
  };

  const handleLoadSample = (lang: ProgrammingLanguage) => {
    const mod = getLanguageDefinition(lang);
    const sample = mod?.exampleErrorMessages[0];
    if (!sample) return;
    setLanguage(lang);
    setCode(sample.code);
    setErrorMessage(sample.errorMessage);
    setLineNumber(sample.lineNumber ?? '');
    setAiReview('');
    setAiReviewProvider('');
    setAiReviewError('');
    setValidationWarning('');
    setDismissedAutoSuggest(false);
    setResult(null);
  };

  const scheduleCopyReset = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    const timerId = window.setTimeout(() => {
      setter(false);
    }, 1800);
    copyTimersRef.current.push(timerId);
  };

  const handleCopyUserCode = async () => {
    if (!code.trim()) {
      onToast('info', 'Code editor is empty');
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopiedUserCode(true);
      onToast('success', 'Code copied to clipboard');
      scheduleCopyReset(setCopiedUserCode);
    } catch {
      onToast('error', 'Could not access clipboard');
    }
  };

  const handleCopyExplanation = async () => {
    if (!result?.errorItem) return;
    const text = [
      `${result.errorItem.name} (${result.errorItem.language} · ${result.errorItem.category})`,
      '',
      'Simple Explanation:',
      result.errorItem.simpleExplanation,
      '',
      'Why It Happened:',
      ...result.errorItem.commonCauses.map((c) => `- ${c}`),
      '',
      'Step-by-Step Fix:',
      ...result.errorItem.stepByStepSolution.map((s, i) => `${i + 1}. ${s}`),
      '',
      `Learning Tip: ${result.errorItem.learningTip}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedExplanation(true);
      onToast('success', 'Explanation copied to clipboard');
      scheduleCopyReset(setCopiedExplanation);
    } catch {
      onToast('error', 'Could not access clipboard');
    }
  };

  const handleCopyCorrectedCode = async () => {
    if (!result?.errorItem) return;
    try {
      await navigator.clipboard.writeText(
        suggestedCodeFix?.code ?? result.errorItem.correctedCode
      );
      setCopiedCorrectedCode(true);
      onToast('success', 'Corrected code copied to clipboard');
      scheduleCopyReset(setCopiedCorrectedCode);
    } catch {
      onToast('error', 'Could not access clipboard');
    }
  };

  const handleSaveResultToJournal = () => {
    if (result?.matched && result.errorItem) {
      onSaveToJournal({
        language: result.language,
        title: result.extractedSymbol
          ? `${result.errorItem.name} (${result.extractedSymbol})`
          : result.errorItem.name,
        category: result.errorItem.category,
        errorMessage: errorMessage.trim() || result.errorItem.name,
        codeSnippet: code.trim() || result.errorItem.incorrectCode,
        explanation: result.errorItem.simpleExplanation,
        solution: result.errorItem.stepByStepSolution.join(' '),
      });
    } else {
      onSaveToJournal({
        language,
        title:
          errorMessage.trim().split('\n')[0]?.slice(0, 70) ||
          'Unrecognized Error',
        category: 'Runtime Errors',
        errorMessage: errorMessage.trim(),
        codeSnippet: code.trim(),
        explanation: '',
        solution: '',
      });
    }
  };

  const handleSaveResultToLibrary = () => {
    if (!result?.matched || !result.errorItem || !onSaveToLibrary) return;
    const base = result.errorItem;
    const title = result.extractedSymbol
      ? `${base.name} (${result.extractedSymbol})`
      : base.name;

    onSaveToLibrary({
      name: title,
      language: result.language,
      category: base.category,
      difficulty: base.difficulty,
      topic: base.topic,
      errorType: base.errorType,
      severity: result.severity ?? base.severity,
      shortExplanation:
        result.explanationLevels?.beginner.whatHappened ?? base.shortExplanation,
      definition: base.definition,
      simpleExplanation:
        result.explanationLevels?.beginner.whatHappened ?? base.simpleExplanation,
      commonCauses: base.commonCauses,
      incorrectCode: code.trim() || base.incorrectCode,
      correctedCode: base.correctedCode,
      stepByStepSolution: base.stepByStepSolution,
      preventionTips: base.preventionTips,
      learningTip:
        result.explanationLevels?.intermediate.howToAvoid ?? base.learningTip,
      relatedConcept: base.relatedConcept,
      matchPatterns: base.matchPatterns,
      relatedErrorIds: base.relatedErrorIds,
    });
  };

  const handleSaveToRevision = () => {
    if (!onSaveToRevision) return;
    if (result?.matched && result.errorItem) {
      const title = result.extractedSymbol
        ? `${result.errorItem.name} (${result.extractedSymbol})`
        : result.errorItem.name;
      onSaveToRevision({
        title,
        language: result.language,
        category: result.errorItem.category,
        notes: result.errorItem.learningTip || result.errorItem.simpleExplanation,
        sourceErrorId: result.errorItem.id,
      });
    } else {
      onSaveToRevision({
        title:
          errorMessage.trim().split('\n')[0]?.slice(0, 70) ||
          `${language} Debugging Review`,
        language,
        category: 'Runtime Errors',
        notes: errorMessage.trim().slice(0, 200) || undefined,
      });
    }
  };

  const activeExplanationLevel = useMemo(() => {
    if (!result?.explanationLevels) return null;
    if (explanationDepth === 'Intermediate') {
      return result.explanationLevels.intermediate;
    }
    if (explanationDepth === 'Deep Dive') {
      return result.explanationLevels.deepDive;
    }
    return result.explanationLevels.beginner;
  }, [explanationDepth, result?.explanationLevels]);

  const codeExplanation = useMemo(
    () => buildBeginnerCodeExplanation(code, language),
    [code, language]
  );

  const similarMistakes = useMemo(() => {
    if (!result || journalEntries.length === 0) return [];
    const targetName = (result.errorItem?.name ?? '').toLowerCase();
    const targetMsg = errorMessage.toLowerCase();
    const targetCat = (result.errorItem?.category ?? '').toLowerCase();

    return journalEntries
      .filter((entry) => {
        if (entry.language !== result.language) return false;
        const entryTitle = entry.title.toLowerCase();
        const entryMsg = entry.errorMessage.toLowerCase();
        if (targetName && (entryTitle.includes(targetName) || targetName.includes(entryTitle))) {
          return true;
        }
        if (
          targetMsg &&
          entryMsg &&
          (entryMsg.includes(targetMsg.slice(0, 24)) ||
            targetMsg.includes(entryMsg.slice(0, 24)))
        ) {
          return true;
        }
        if (targetCat && entry.category.toLowerCase() === targetCat) {
          return true;
        }
        return false;
      })
      .slice(0, 3);
  }, [errorMessage, journalEntries, result]);

  const codeLines = code ? code.split('\n') : [''];
  const isLongMessage = errorMessage.length > 15000;

  return (
    <div className="space-y-6">
      {/* Page Heading & Sample Quick-Fill */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/10 p-2 shrink-0">
              <AnalyzerIllustration className="w-20 h-14" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                Smart Code Analyzer
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
                Paste code alone for local static checks, or add an error message for a more precise diagnosis. You can also request an AI code review.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-[#94A3B8] mr-1">
              Load example:
            </span>
            {quickExampleLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleLoadSample(lang)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                  language === lang
                    ? 'border-[#8B5CF6]/60 bg-[#8B5CF6]/10 text-[#8B5CF6] dark:text-[#A78BFA]'
                    : 'border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]/60 hover:text-[#8B5CF6]'
                }`}
              >
                {lang} Example
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Analyzer Input Form */}
      <form
        onSubmit={handleAnalyzeSubmit}
        className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5"
      >
        {validationWarning && (
          <div
            role="alert"
            className="flex items-center gap-2.5 p-3.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-sm text-amber-800 dark:text-amber-300"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationWarning}</span>
          </div>
        )}

        {autoSuggestion && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
              <Sparkles className="w-4 h-4 text-[#8B5CF6] shrink-0" />
              <span>
                Input looks like <strong>{autoSuggestion.language}</strong> ({autoSuggestion.reason}).
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLanguage(autoSuggestion.language);
                  setResult(null);
                  setDismissedAutoSuggest(true);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                Switch to {autoSuggestion.language}
              </button>
              <button
                type="button"
                onClick={() => setDismissedAutoSuggest(true)}
                className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="analyzer-language"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Programming Language
            </label>
            <LanguageSelector
              id="analyzer-language"
              value={language}
              onChange={(next) => {
                setLanguage(next);
                setValidationWarning('');
                setResult(null);
                setShowCanonicalExample(false);
                setDismissedAutoSuggest(false);
              }}
            />
          </div>

          <div>
            <label
              htmlFor="analyzer-line"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Line Number (Optional)
            </label>
            <input
              id="analyzer-line"
              type="text"
              inputMode="numeric"
              value={lineNumber}
              onChange={(e) =>
                setLineNumber(e.target.value.replace(/[^\d]/g, '').slice(0, 6))
              }
              placeholder="e.g., 14 (auto-detected from message if omitted)"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>
        </div>

        {/* Code editor and optional diagnostic context */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Code Editor Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="analyzer-code"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Code Editor ({language})
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyUserCode}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {copiedUserCode ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCode('')}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <div className="flex rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-900 dark:bg-[#0B1020] overflow-hidden focus-within:ring-2 focus-within:ring-[#8B5CF6]/50">
              <div
                aria-hidden="true"
                className="select-none py-3 px-2.5 bg-slate-950/60 dark:bg-[#111827] border-r border-slate-800 text-right font-mono text-[12px] leading-6 text-slate-500 tabular-nums min-w-[2.5rem]"
              >
                {codeLines.slice(0, 1000).map((_, idx) => (
                  <div
                    key={idx}
                    className={
                      lineNumber && Number(lineNumber) === idx + 1
                        ? 'text-red-400 font-semibold'
                        : undefined
                    }
                  >
                    {idx + 1}
                  </div>
                ))}
              </div>
              <textarea
                id="analyzer-code"
                rows={10}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setDismissedAutoSuggest(false);
                  if (validationWarning) setValidationWarning('');
                }}
                placeholder={`Paste your ${language} code here...`}
                spellCheck={false}
                className="flex-1 w-full px-3.5 py-3 text-[13px] leading-6 font-mono bg-transparent text-slate-100 placeholder:text-slate-500 focus:outline-none resize-y"
              />
            </div>
          </div>

          {/* Error Message Panel */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="analyzer-message"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Compiler or Runtime Error Message (Optional)
              </label>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>

            <textarea
              id="analyzer-message"
              rows={10}
              value={errorMessage}
              onChange={(e) => {
                setErrorMessage(e.target.value);
                setDismissedAutoSuggest(false);
                if (validationWarning) setValidationWarning('');
              }}
              placeholder={`Optional: paste the exact ${language} compiler/runtime error or stack trace here...`}
              spellCheck={false}
              className="flex-1 w-full px-4 py-3 text-[13px] leading-6 font-mono rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 resize-y"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-[#94A3B8]">
              {isLongMessage
                ? 'Long output detected: the first 15,000 characters will be analyzed safely.'
                : 'Paste the full error line or stack trace from your compiler, terminal, or browser console.'}
            </p>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
            Local analysis runs on this device. When you click AI Review, your code is sent to the BUGBOOK server and then to the configured AI provider. If the primary provider is unavailable, a configured backup provider may also receive your code. Never submit passwords, API keys, personal data, or confidential source code.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => void handleAiCodeReview()}
              disabled={isAiReviewing || !code.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-[#8B5CF6]/40 text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#8B5CF6]/10 disabled:opacity-50 transition-colors"
              title="Sends the code to the configured AI provider for text-based review; code is not executed"
            >
              {isAiReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isAiReviewing ? 'AI Reviewing...' : 'AI Review Code'}</span>
            </button>
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white transition-colors"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze Code / Error</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Loading State */}
      {isAnalyzing && (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-8 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-7 h-7 text-[#8B5CF6] animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
            Analyzing {language} code and supplied diagnostic...
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            Normalizing trace and checking {language} detection rules.
          </p>
        </div>
      )}

      {(aiReview || aiReviewError || isAiReviewing) && (
        <section className="rounded-xl border border-violet-500/30 bg-white dark:bg-[#151D30] p-5 sm:p-6 space-y-3" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-[#F8FAFC]">AI Code Review</h3>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">{aiReviewProvider || 'Reviewing submitted code'}</p>
            </div>
            {aiReview && <button type="button" onClick={() => void navigator.clipboard.writeText(aiReview).then(() => onToast('success', 'AI review copied')).catch(() => onToast('error', 'Could not access clipboard'))} className="text-xs rounded-lg border border-slate-200 dark:border-[#24314F] px-3 py-2">Copy review</button>}
          </div>
          {isAiReviewing && <p className="text-sm text-slate-500">Requesting an AI review. Your code is sent to the configured AI provider; it is not executed.</p>}
          {aiReviewError && <p role="alert" className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-amber-800 dark:text-amber-200">{aiReviewError}</p>}
          {aiReview && <pre className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700 dark:text-slate-200 font-sans">{aiReview}</pre>}
          <p className="text-xs text-slate-500 dark:text-slate-400">AI suggestions are text-based and may be incorrect. BUGBOOK does not compile or execute this code; verify changes with a trusted compiler and tests.</p>
        </section>
      )}

      {/* Result Panel */}
      {!isAnalyzing && result && (
        <section className="space-y-6">
          {!errorMessage.trim() && (
            <div
              role="status"
              className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
            >
              <strong>Code-only analysis:</strong> No compiler or runtime error message was provided.
              BUGBOOK is analyzing the submitted code using local static checks; this is not a
              confirmed compiler or runtime diagnosis.
            </div>
          )}

          {!result.matched || !result.errorItem ? (
            /* Honest Uncertain Diagnosis Handling */
            <div className="rounded-xl border border-amber-500/30 bg-white dark:bg-[#151D30] p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <AlertCircle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-amber-600 dark:text-[#F59E0B]">
                    {result.language} · {result.diagnosticKind} · {result.confidenceLabel}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                    We couldn&apos;t confidently identify this error using our current {result.language} knowledge base.
                  </h3>
                  {result.uncertaintyReason && (
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-[#94A3B8]">
                      {result.uncertaintyReason}
                    </p>
                  )}
                  {(result.fileName || result.lineNumber || result.extractedSymbol) && (
                    <p className="mt-1.5 text-xs font-mono text-slate-500 dark:text-[#94A3B8] tabular-nums">
                      {result.fileName ? `File: ${result.fileName}` : ''}
                      {result.fileName && result.lineNumber ? ' · ' : ''}
                      {result.lineNumber ? `Code Location: Line ${result.lineNumber}` : ''}
                      {result.columnNumber ? `, Col ${result.columnNumber}` : ''}
                      {(result.fileName || result.lineNumber) && result.extractedSymbol ? ' · ' : ''}
                      {result.extractedSymbol ? `Symbol: ${result.extractedSymbol}` : ''}
                    </p>
                  )}
                  {result.detectedContextHint && (
                    <p className="mt-2 text-sm text-[#8B5CF6] dark:text-[#A78BFA]">
                      {result.detectedContextHint}
                    </p>
                  )}
                  {result.missingContextNotice && (
                    <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{result.missingContextNotice}</span>
                    </div>
                  )}

                  <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-[#94A3B8] list-disc pl-5">
                    {(result.requestedContext ?? [
                      'Check that you pasted the full error message line from the compiler or console.',
                      'Verify that the selected programming language matches your code.',
                    ]).map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                    <li>Browse the Error Library or save this manually to your Learning Journal.</li>
                  </ul>
                </div>
              </div>

              {result.stackTrace &&
                (result.stackTrace.hasStackTrace ||
                  result.stackTrace.isIncomplete) && (
                  <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                        <Terminal className="w-4 h-4 text-[#06B6D4]" />
                        <span>Stack Trace Breakdown</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-[#94A3B8] tabular-nums">
                        {result.stackTrace.frames.length}{' '}
                        {result.stackTrace.frames.length === 1
                          ? 'frame'
                          : 'frames'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                      {result.stackTrace.executionFlowSummary}
                    </p>
                    {result.stackTrace.isIncomplete &&
                      result.stackTrace.completenessNotes.length > 0 && (
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          {result.stackTrace.completenessNotes.join(' ')}
                        </p>
                      )}
                  </div>
                )}

              {result.providerMetadata && (
                <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                  <Cpu className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-800 dark:text-slate-200">
                      {result.providerMetadata.providerLabel}:{' '}
                    </strong>
                    {result.providerMetadata.verificationNotice}
                  </span>
                </div>
              )}

              {codeExplanation && (
                <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      <Code2 className="w-4 h-4 text-[#06B6D4]" />
                      <span>Beginner Code Snippet Walkthrough</span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                      {codeExplanation.summary}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {codeExplanation.lineExplanations.map((line) => (
                      <div
                        key={line.lineNumber}
                        className="rounded-md border border-slate-200/80 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3 py-2 text-xs"
                      >
                        <p className="font-mono text-slate-800 dark:text-slate-200 truncate">
                          <span className="text-slate-400 mr-2 tabular-nums">L{line.lineNumber}</span>
                          {line.code}
                        </p>
                        <p className="mt-1 text-slate-600 dark:text-[#94A3B8]">
                          {line.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {codeExplanation.disclosure}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {result.suggestedLanguage && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextLang = result.suggestedLanguage!;
                      setLanguage(nextLang);
                      runAnalysis(nextLang, code, errorMessage, lineNumber);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                  >
                    <span>Switch to {result.suggestedLanguage} &amp; Re-analyze</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onBrowseLibrary}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse Error Library</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveResultToJournal}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <BookMarked className="w-4 h-4" />
                  <span>Save Manually to Journal</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <span>Analyze Another Error</span>
                </button>
              </div>
            </div>
          ) : (
            /* Matched Error Result Panel */
            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] overflow-hidden">
              {/* A. Detected Error Header */}
              <div className="p-6 border-b border-slate-200 dark:border-[#24314F] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                    <LanguageBadge language={result.errorItem.language} />
                    <span aria-hidden="true">·</span>
                    <span>{result.errorItem.category}</span>
                    {result.severity && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Severity: {result.severity}</span>
                      </>
                    )}
                    {(result.fileName || result.lineNumber) && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {result.fileName ? `${result.fileName} ` : ''}
                          {result.lineNumber ? `Code Location: Line ${result.lineNumber}` : ''}
                          {result.columnNumber ? `, Col ${result.columnNumber}` : ''}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#10B981]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {result.diagnosticKind} ({result.confidenceLabel})
                      </span>
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {result.errorItem.name}
                  </h3>

                  {result.probableCause && (
                    <p className="mt-1.5 text-xs text-[#8B5CF6] dark:text-[#A78BFA]">
                      <span className="font-semibold">Probable Cause: </span>
                      {result.probableCause}
                    </p>
                  )}

                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Verification status: {result.diagnosticKind} only — local compiler / linter was not run.
                  </p>
                </div>

                {/* Primary Working Actions */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveResultToJournal}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>Save to Journal</span>
                  </button>

                  {onSaveToLibrary && (
                    <button
                      type="button"
                      onClick={handleSaveResultToLibrary}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#8B5CF6]/40 text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#8B5CF6]/10 transition-colors whitespace-nowrap"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>Save to Library</span>
                    </button>
                  )}

                  {onSaveToRevision && (
                    <button
                      type="button"
                      onClick={handleSaveToRevision}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10 transition-colors whitespace-nowrap"
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Add to Revision</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyExplanation}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {copiedExplanation ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy Explanation</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyCorrectedCode}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {copiedCorrectedCode ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>Copy Code</span>
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Honest Provider & Missing Context Banner */}
                {(result.providerMetadata || result.missingContextNotice) && (
                  <div className="space-y-2.5">
                    {result.providerMetadata && (
                      <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-[#94A3B8]">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                          <span>
                            <strong className="text-slate-800 dark:text-slate-200">
                              {result.providerMetadata.providerLabel}:{' '}
                            </strong>
                            {result.providerMetadata.verificationNotice}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {result.providerMetadata.isLiveAIModel
                            ? 'AI Model Active'
                            : 'Offline Rules Only'}
                        </span>
                      </div>
                    )}

                    {result.missingContextNotice && (
                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{result.missingContextNotice}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Category Distinction Clarity */}
                <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
                  {getCategoryDistinctionText(result.errorItem.category)}
                </div>

                {/* Similar Previous Mistakes from Learning Memory */}
                {similarMistakes.length > 0 && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                      <History className="w-4 h-4 shrink-0" />
                      <span>Similar Previous Mistakes in Your Journal ({similarMistakes.length})</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                      You encountered a related {result.language} mistake before. Review your earlier note to avoid repeating the same pattern:
                    </p>
                    <div className="space-y-1.5">
                      {similarMistakes.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                              {entry.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-[#94A3B8] tabular-nums">
                              {entry.category} · {entry.status} · {new Date(entry.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          {onOpenJournalEntry && (
                            <button
                              type="button"
                              onClick={() => onOpenJournalEntry(entry)}
                              className="font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
                            >
                              Open Entry
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Smart Stack Trace Analysis */}
                {result.stackTrace &&
                  (result.stackTrace.hasStackTrace ||
                    result.stackTrace.isIncomplete) && (
                    <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                          <Terminal className="w-4 h-4 text-[#06B6D4]" />
                          <span>Stack Trace Breakdown</span>
                          {result.stackTrace.exceptionType && (
                            <span className="font-mono text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA]">
                              ({result.stackTrace.exceptionType})
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-[#94A3B8]">
                          {result.stackTrace.frames.length}{' '}
                          {result.stackTrace.frames.length === 1
                            ? 'frame'
                            : 'frames'}{' '}
                          parsed
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                        {result.stackTrace.executionFlowSummary}
                      </p>

                      {result.stackTrace.isIncomplete &&
                        result.stackTrace.completenessNotes.length > 0 && (
                          <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                            {result.stackTrace.completenessNotes.join(' ')}
                          </div>
                        )}

                      {result.stackTrace.primaryFrame && (
                        <div className="rounded-lg border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100">
                          <span className="font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                            Primary Failure Frame:{' '}
                          </span>
                          <span className="font-mono">
                            {result.stackTrace.primaryFrame.fileName ??
                              'unknown file'}
                            {result.stackTrace.primaryFrame.lineNumber
                              ? `:${result.stackTrace.primaryFrame.lineNumber}`
                              : ''}
                            {result.stackTrace.primaryFrame.columnNumber
                              ? `:${result.stackTrace.primaryFrame.columnNumber}`
                              : ''}
                          </span>
                          {result.stackTrace.primaryFrame.functionName && (
                            <span>
                              {' '}
                              in{' '}
                              <code className="font-mono">
                                {result.stackTrace.primaryFrame.functionName}
                              </code>
                            </span>
                          )}{' '}
                          <span className="text-slate-500 dark:text-slate-400">
                            (
                            {result.stackTrace.primaryFrame.isUserCode
                              ? 'User Code'
                              : 'Runtime / Library'}
                            )
                          </span>
                        </div>
                      )}

                      {result.stackTrace.frames.length > 0 && (
                        <ol className="space-y-1.5 text-xs">
                          {result.stackTrace.frames.map((frame) => (
                            <li
                              key={`${frame.index}-${frame.rawLine}`}
                              className="flex flex-wrap items-baseline justify-between gap-2 rounded-md border border-slate-200/70 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3 py-2"
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0">
                                <span className="font-mono text-slate-400 tabular-nums">
                                  #{frame.index}
                                </span>
                                <span className="font-mono font-medium text-slate-800 dark:text-slate-100 truncate">
                                  {frame.functionName || '(anonymous frame)'}
                                </span>
                                {frame.fileName && (
                                  <span className="font-mono text-slate-500 dark:text-[#94A3B8] tabular-nums">
                                    {frame.fileName}
                                    {frame.lineNumber
                                      ? `:${frame.lineNumber}`
                                      : ''}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`text-[11px] font-medium shrink-0 ${
                                  frame.isUserCode
                                    ? 'text-emerald-600 dark:text-[#10B981]'
                                    : 'text-slate-500 dark:text-[#94A3B8]'
                                }`}
                              >
                                {frame.isUserCode ? 'User Code' : 'Runtime'}
                              </span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}

                {/* Explanation Depth Switcher */}
                {result.explanationLevels && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <Layers className="w-4 h-4 text-[#8B5CF6]" />
                      <span>Explanation Depth:</span>
                    </div>
                    <div
                      className="inline-flex items-center gap-1"
                      role="tablist"
                      aria-label="Explanation depth level"
                    >
                      {(
                        ['Beginner', 'Intermediate', 'Deep Dive'] as const
                      ).map((level) => (
                        <button
                          key={level}
                          type="button"
                          role="tab"
                          aria-selected={explanationDepth === level}
                          onClick={() => setExplanationDepth(level)}
                          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                            explanationDepth === level
                              ? 'bg-[#8B5CF6] text-white'
                              : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* B. Simple Explanation & C. Why It Happened */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      Simple Explanation
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                      {activeExplanationLevel?.whatHappened ??
                        result.errorItem.simpleExplanation}
                    </p>
                    {activeExplanationLevel && (
                      <p className="mt-2 text-xs text-[#8B5CF6] dark:text-[#A78BFA]">
                        <span className="font-semibold">Concept Involved: </span>
                        {activeExplanationLevel.conceptInvolved}
                      </p>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {result.errorItem.definition}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                      Why It Happened
                    </h4>
                    {activeExplanationLevel && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {activeExplanationLevel.whyItHappened}
                      </p>
                    )}
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-[#94A3B8] list-disc pl-5">
                      {result.errorItem.commonCauses.map((cause, idx) => (
                        <li key={idx}>{cause}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* D. Incorrect Code & E. Corrected Code */}
                <div className="space-y-3">
                  {code.trim() && (
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => setShowCanonicalExample((prev) => !prev)}
                        className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
                      >
                        {showCanonicalExample
                          ? 'Show your submitted code'
                          : 'View standard library example instead'}
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {code.trim() && !showCanonicalExample ? (
                      <CodeBlock
                        code={code.trim()}
                        label="Your Submitted Code (Incorrect)"
                        variant="incorrect"
                        highlightLine={result.lineNumber}
                        onCopySuccess={() =>
                          onToast('info', 'Submitted code copied')
                        }
                      />
                    ) : (
                      <CodeBlock
                        code={result.errorItem.incorrectCode}
                        label="Incorrect Code Example"
                        variant="incorrect"
                        onCopySuccess={() =>
                          onToast('info', 'Incorrect example copied')
                        }
                      />
                    )}

                    <CodeBlock
                      code={suggestedCodeFix?.code ?? result.errorItem.correctedCode}
                      label={
                        suggestedCodeFix?.label ?? 'Library Reference Example'
                      }
                      variant="corrected"
                      onCopySuccess={() =>
                        onToast('success', 'Corrected code copied')
                      }
                    />
                  </div>

                  {codeExplanation && (
                    <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                          <Code2 className="w-4 h-4 text-[#06B6D4]" />
                          <span>Beginner Code Snippet Walkthrough</span>
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-[#94A3B8]">
                          {codeExplanation.summary}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {codeExplanation.lineExplanations.map((line) => (
                          <div
                            key={line.lineNumber}
                            className="rounded-md border border-slate-200/80 dark:border-[#24314F] bg-white dark:bg-[#151D30] px-3 py-2 text-xs"
                          >
                            <p className="font-mono text-slate-800 dark:text-slate-200 truncate">
                              <span className="text-slate-400 mr-2 tabular-nums">L{line.lineNumber}</span>
                              {line.code}
                            </p>
                            <p className="mt-1 text-slate-600 dark:text-[#94A3B8]">
                              {line.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {codeExplanation.disclosure}
                      </p>
                    </div>
                  )}
                </div>

                {/* F. Step-by-Step Fix & G. Learning Tip + Prevention */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2 border-t border-slate-200 dark:border-[#24314F]">
                  <div className="lg:col-span-2 space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        Step-by-Step Fix
                      </h4>
                      <ol className="mt-2.5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {result.errorItem.stepByStepSolution.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#8B5CF6] dark:text-[#A78BFA] mt-0.5 tabular-nums">
                              {idx + 1}.
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      {activeExplanationLevel && (
                        <div className="mt-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                          <p>
                            <strong className="text-emerald-700 dark:text-[#10B981]">
                              How to Correct ({explanationDepth}):{' '}
                            </strong>
                            {activeExplanationLevel.howToCorrect}
                          </p>
                          <p className="text-slate-600 dark:text-[#94A3B8]">
                            <strong>Why This Fix Works: </strong>
                            {activeExplanationLevel.correctionExplanation}
                          </p>
                        </div>
                      )}
                    </div>

                    {result.errorItem.preventionTips.length > 0 && (
                      <div className="pt-2">
                        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          <span>How to Prevent This Next Time</span>
                        </h4>
                        {activeExplanationLevel && (
                          <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200">
                            {activeExplanationLevel.howToAvoid}
                          </p>
                        )}
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8] list-disc pl-5">
                          {result.errorItem.preventionTips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 self-start">
                    <div className="rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-[#24314F] p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                        <span>Learning Tip</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                        {result.errorItem.learningTip}
                      </p>
                      {result.errorItem.relatedConcept && (
                        <p className="mt-3 pt-2.5 border-t border-slate-200 dark:border-[#24314F] text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Related Concept:{' '}
                          </span>
                          {result.errorItem.relatedConcept}
                        </p>
                      )}
                    </div>

                    {result.suggestedPractice && (
                      <div className="rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA]">
                          <Target className="w-4 h-4 shrink-0" />
                          <span>Suggested Practice Exercise</span>
                        </div>
                        <p className="text-xs font-medium text-slate-900 dark:text-[#F8FAFC]">
                          {result.suggestedPractice.language} ·{' '}
                          {result.suggestedPractice.topic}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                          {result.suggestedPractice.question}
                        </p>
                        {result.suggestedPractice.learningObjective && (
                          <p className="text-[11px] text-slate-600 dark:text-[#94A3B8]">
                            Objective: {result.suggestedPractice.learningObjective}
                          </p>
                        )}
                        {onPracticeSuggested && (
                          <button
                            type="button"
                            onClick={() =>
                              onPracticeSuggested(
                                result.suggestedPractice!.language,
                                result.suggestedPractice!.topic
                              )
                            }
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                          >
                            <Target className="w-3.5 h-3.5" />
                            <span>Start Practice Exercise</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* H. Related Concepts, Related Errors & Analyze Another Error */}
                <div className="pt-4 border-t border-slate-200 dark:border-[#24314F] space-y-4">
                  {result.relatedConcepts && result.relatedConcepts.length > 0 && (
                    <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Related Concepts:{' '}
                      </span>
                      {result.relatedConcepts.join(' · ')}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                        Related Errors:
                      </span>
                      {result.relatedErrors.map((rel) => (
                        <button
                          key={rel.id}
                          type="button"
                          onClick={() => onOpenLibraryError(rel)}
                          className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-[#8B5CF6] dark:text-[#A78BFA] hover:border-[#8B5CF6]/60 transition-colors"
                        >
                          {rel.language}: {rel.name}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={onBrowseLibrary}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>View Related in Library</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Analyze Another Error</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
