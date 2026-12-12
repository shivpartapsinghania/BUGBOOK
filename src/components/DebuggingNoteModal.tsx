import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  DebuggingNote,
  JournalEntry,
  ProgrammingLanguage,
} from '../types/bugbook';

interface DebuggingNoteModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialData?: Partial<DebuggingNote>;
  defaultLanguage: ProgrammingLanguage;
  journalEntries: JournalEntry[];
  onSave: (data: {
    title: string;
    language: ProgrammingLanguage;
    tips: string;
    codeSnippet: string;
    linkedJournalEntryId?: string;
  }) => void;
  onClose: () => void;
}

export const DebuggingNoteModal: React.FC<DebuggingNoteModalProps> = ({
  open,
  mode,
  initialData,
  defaultLanguage,
  journalEntries,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState<ProgrammingLanguage>(defaultLanguage);
  const [tips, setTips] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [linkedJournalEntryId, setLinkedJournalEntryId] = useState<string>('');
  const [errors, setErrors] = useState<{ title?: string; tips?: string }>({});

  useEffect(() => {
    if (!open) return;
    setTitle(initialData?.title ?? '');
    setLanguage(initialData?.language ?? defaultLanguage);
    setTips(initialData?.tips ?? '');
    setCodeSnippet(initialData?.codeSnippet ?? '');
    setLinkedJournalEntryId(initialData?.linkedJournalEntryId ?? '');
    setErrors({});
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
    const nextErrors: { title?: string; tips?: string } = {};
    if (!title.trim()) {
      nextErrors.title = 'Please enter a short note title.';
    }
    if (!tips.trim() && !codeSnippet.trim()) {
      nextErrors.tips =
        'Please write debugging tips or save a code snippet for this note.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      title: title.trim(),
      language,
      tips: tips.trim(),
      codeSnippet,
      linkedJournalEntryId: linkedJournalEntryId || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#24314F]">
          <h2
            id="note-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]"
          >
            {mode === 'create'
              ? 'New Debugging Note'
              : 'Edit Debugging Note'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close note modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="note-language"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Programming Language *
              </label>
              <select
                id="note-language"
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as ProgrammingLanguage)
                }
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
                htmlFor="note-linked-entry"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Link to Journal Entry (Optional)
              </label>
              <select
                id="note-linked-entry"
                value={linkedJournalEntryId}
                onChange={(e) => setLinkedJournalEntryId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              >
                <option value="">None (Standalone note)</option>
                {journalEntries.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.language}: {entry.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="note-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Note Title *
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Always use === for strict comparisons in JS"
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 ${
                errors.title
                  ? 'border-red-500/70'
                  : 'border-slate-200 dark:border-[#24314F]'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="note-tips"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Debugging Tips *
            </label>
            <textarea
              id="note-tips"
              rows={3}
              value={tips}
              onChange={(e) => {
                setTips(e.target.value);
                if (errors.tips) setErrors((prev) => ({ ...prev, tips: undefined }));
              }}
              placeholder="Write your reminder, troubleshooting steps, or takeaway..."
              className={`w-full px-3.5 py-2 text-sm rounded-lg border bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 ${
                errors.tips
                  ? 'border-red-500/70'
                  : 'border-slate-200 dark:border-[#24314F]'
              }`}
            />
            {errors.tips && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.tips}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="note-snippet"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Code Snippet (Optional)
            </label>
            <textarea
              id="note-snippet"
              rows={4}
              value={codeSnippet}
              onChange={(e) => {
                setCodeSnippet(e.target.value);
                if (errors.tips) setErrors((prev) => ({ ...prev, tips: undefined }));
              }}
              placeholder="Paste a reusable pattern or fixed example..."
              spellCheck={false}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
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
              {mode === 'create' ? 'Save Note' : 'Update Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
