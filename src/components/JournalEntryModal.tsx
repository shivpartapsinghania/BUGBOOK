import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  JournalEntry,
  JournalStatus,
  ProgrammingLanguage,
} from '../types/bugbook';
import { normalizeTagsList } from '../utils/journalStorage';

interface JournalEntryModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData?: Partial<JournalEntry>;
  defaultLanguage: ProgrammingLanguage;
  onSave: (data: {
    language: ProgrammingLanguage;
    title: string;
    category: string;
    errorMessage: string;
    codeSnippet: string;
    explanation: string;
    solution: string;
    personalNote: string;
    status: JournalStatus;
    tags?: string[];
  }) => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS = [
  'Syntax Errors',
  'Runtime Errors',
  'Logical Errors',
  'Compilation Errors',
  'Type Errors',
];

interface FieldErrors {
  title?: string;
  explanation?: string;
  solution?: string;
}

export const JournalEntryModal: React.FC<JournalEntryModalProps> = ({
  open,
  mode,
  initialData,
  defaultLanguage,
  onSave,
  onClose,
}) => {
  const [language, setLanguage] = useState<ProgrammingLanguage>(defaultLanguage);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Runtime Errors');
  const [errorMessage, setErrorMessage] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [explanation, setExplanation] = useState('');
  const [solution, setSolution] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [status, setStatus] = useState<JournalStatus>('Unsolved');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!open) return;
    setLanguage(initialData?.language ?? defaultLanguage);
    setTitle(initialData?.title ?? '');
    setCategory(initialData?.category ?? 'Runtime Errors');
    setErrorMessage(initialData?.errorMessage ?? '');
    setCodeSnippet(initialData?.codeSnippet ?? '');
    setExplanation(initialData?.explanation ?? '');
    setSolution(initialData?.solution ?? '');
    setPersonalNote(initialData?.personalNote ?? '');
    setTagsInput((initialData?.tags ?? []).join(', '));
    setStatus(initialData?.status ?? 'Unsolved');
    setFieldErrors({});
  }, [open, initialData, defaultLanguage]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: FieldErrors = {};

    if (!title.trim()) {
      errors.title = 'Please enter a short error title (e.g., NullPointerException).';
    }
    if (!explanation.trim() && !errorMessage.trim()) {
      errors.explanation =
        'Please write an explanation or paste the error message so you remember what went wrong.';
    }
    if (status === 'Solved' && !solution.trim()) {
      errors.solution =
        'Since this error is marked Solved, briefly describe the fix in Solution.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onSave({
      language,
      title: title.trim(),
      category,
      errorMessage: errorMessage.trim(),
      codeSnippet,
      explanation: explanation.trim(),
      solution: solution.trim(),
      personalNote: personalNote.trim(),
      status,
      tags: normalizeTagsList(tagsInput.split(',')),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#24314F]">
          <h2
            id="journal-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]"
          >
            {mode === 'create' ? 'Add New Journal Entry' : 'Edit Journal Entry'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="journal-language"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Programming Language *
              </label>
              <select
                id="journal-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as ProgrammingLanguage)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              >
                {SUPPORTED_LANGUAGE_NAMES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="journal-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Error Category *
              </label>
              <select
                id="journal-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="journal-status"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Status *
              </label>
              <select
                id="journal-status"
                value={status}
                onChange={(e) => {
                  const next = e.target.value as JournalStatus;
                  setStatus(next);
                  if (next === 'Unsolved' && fieldErrors.solution) {
                    setFieldErrors((prev) => ({ ...prev, solution: undefined }));
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              >
                <option value="Unsolved">Unsolved</option>
                <option value="Solved">Solved</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="journal-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Error Title *
            </label>
            <input
              id="journal-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g., NullPointerException when reading student name"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 ${
                fieldErrors.title
                  ? 'border-red-500/70'
                  : 'border-slate-200 dark:border-[#24314F]'
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="journal-message"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Error Message
            </label>
            <textarea
              id="journal-message"
              rows={2}
              value={errorMessage}
              onChange={(e) => {
                setErrorMessage(e.target.value);
                if (fieldErrors.explanation) {
                  setFieldErrors((prev) => ({ ...prev, explanation: undefined }));
                }
              }}
              placeholder="Paste the exact compiler or runtime error message..."
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <div>
            <label
              htmlFor="journal-code"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Code Snippet
            </label>
            <textarea
              id="journal-code"
              rows={4}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="Paste the code that caused this error..."
              spellCheck={false}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <div>
            <label
              htmlFor="journal-explanation"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Explanation *
            </label>
            <textarea
              id="journal-explanation"
              rows={2}
              value={explanation}
              onChange={(e) => {
                setExplanation(e.target.value);
                if (fieldErrors.explanation) {
                  setFieldErrors((prev) => ({ ...prev, explanation: undefined }));
                }
              }}
              placeholder="What caused this error in simple terms?"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 ${
                fieldErrors.explanation
                  ? 'border-red-500/70'
                  : 'border-slate-200 dark:border-[#24314F]'
              }`}
            />
            {fieldErrors.explanation && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {fieldErrors.explanation}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="journal-solution"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Solution {status === 'Solved' ? '*' : ''}
            </label>
            <textarea
              id="journal-solution"
              rows={2}
              value={solution}
              onChange={(e) => {
                setSolution(e.target.value);
                if (fieldErrors.solution) {
                  setFieldErrors((prev) => ({ ...prev, solution: undefined }));
                }
              }}
              placeholder="How did you fix it (or what should you try next)?"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 ${
                fieldErrors.solution
                  ? 'border-red-500/70'
                  : 'border-slate-200 dark:border-[#24314F]'
              }`}
            />
            {fieldErrors.solution && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {fieldErrors.solution}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="journal-note"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Personal Learning Note
            </label>
            <textarea
              id="journal-note"
              rows={2}
              value={personalNote}
              onChange={(e) => setPersonalNote(e.target.value)}
              placeholder="Write a personal reminder or lesson to remember next time..."
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <div>
            <label
              htmlFor="journal-tags"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Tags (Optional, comma-separated)
            </label>
            <input
              id="journal-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., loops, null-safety, exam-prep"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {['syntax', 'loops', 'null-safety', 'pointers', 'async', 'exam-prep'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    const current = normalizeTagsList(tagsInput.split(',')) ?? [];
                    if (!current.includes(tag)) {
                      setTagsInput([...current, tag].join(', '));
                    }
                  }}
                  className="px-2 py-0.5 text-[11px] font-mono rounded border border-slate-200 dark:border-[#24314F] text-slate-600 dark:text-slate-300 hover:border-[#8B5CF6]/60 hover:text-[#8B5CF6] transition-colors"
                >
                  + #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-[#24314F]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors active:scale-[0.99]"
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
