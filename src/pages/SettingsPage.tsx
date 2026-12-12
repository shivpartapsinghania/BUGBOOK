import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  Film,
  Monitor,
  Moon,
  Play,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BugBookLogo } from '../components/BugBookLogo';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  AppSettings,
  ArenaAttemptRecord,
  CompletedQuizRecord,
  DebuggingNote,
  ErrorKnowledgeItem,
  JournalEntry,
  LearningMemoryState,
  PracticeAttemptRecord,
  ProgrammingLanguage,
  ReducedMotionPreference,
  RevisionCadence,
} from '../types/bugbook';
import {
  PLANNED_LANGUAGE_NAMES,
  SUPPORTED_LANGUAGE_NAMES,
} from '../languages/registry';
import {
  exportAllBugBookDataToJson,
  FullBackupValidationResult,
  validateImportedBugBookJson,
} from '../utils/exportImport';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetSettings?: () => void;
  entries: JournalEntry[];
  notes: DebuggingNote[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  completedQuizzes: Record<string, CompletedQuizRecord>;
  savedLibraryErrors?: ErrorKnowledgeItem[];
  learningMemory?: LearningMemoryState;
  onImportBackup: (
    backup: FullBackupValidationResult,
    mode: 'replace' | 'merge'
  ) => void;
  onClearAllData: () => void;
  onLoadSampleData: () => void;
  onReplayIntro: () => void;
  onOpenExplainer?: () => void;
  onToast: (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    description?: string
  ) => void;
}

const ALL_LANGUAGES: ProgrammingLanguage[] = [...SUPPORTED_LANGUAGE_NAMES];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
  entries,
  notes,
  practiceHistory,
  arenaHistory,
  completedQuizzes,
  savedLibraryErrors = [],
  learningMemory,
  onImportBackup,
  onClearAllData,
  onLoadSampleData,
  onReplayIntro,
  onOpenExplainer,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [pendingImport, setPendingImport] =
    useState<FullBackupValidationResult | null>(null);
  const [importError, setImportError] = useState('');

  useEffect(() => {
    if (!pendingImport) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingImport(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingImport]);

  const selectedLanguages: ProgrammingLanguage[] =
    settings.selectedLanguages && settings.selectedLanguages.length > 0
      ? settings.selectedLanguages
      : [settings.defaultLanguage];

  const handleToggleLanguage = (lang: ProgrammingLanguage) => {
    const exists = selectedLanguages.includes(lang);
    if (exists && selectedLanguages.length === 1) {
      onToast(
        'info',
        'Keep at least one language',
        'Select at least one programming language for your Learning Profile.'
      );
      return;
    }
    const next = exists
      ? selectedLanguages.filter((l) => l !== lang)
      : [...selectedLanguages, lang];
    onUpdateSettings({
      ...settings,
      selectedLanguages: next,
    });
  };

  const hasExistingData =
    entries.length > 0 ||
    notes.length > 0 ||
    practiceHistory.length > 0 ||
    arenaHistory.length > 0 ||
    savedLibraryErrors.length > 0 ||
    Object.keys(completedQuizzes).length > 0;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');
    try {
      const text = await file.text();
      const validation = validateImportedBugBookJson(text);
      if (!validation.valid) {
        setImportError(validation.errorMessage || 'Invalid JSON backup file.');
        onToast('error', 'Import Failed', validation.errorMessage);
        return;
      }

      const importedCount =
        validation.entries.length +
        validation.notes.length +
        validation.practiceHistory.length +
        validation.arenaHistory.length +
        Object.keys(validation.completedQuizzes ?? {}).length;

      if (importedCount === 0 && !validation.settings) {
        setImportError(
          'The selected backup file contains no journal entries, notes, practice attempts, or arena records.'
        );
        return;
      }

      if (!hasExistingData) {
        onImportBackup(validation, 'replace');
      } else {
        setPendingImport(validation);
      }
    } catch {
      setImportError('Could not read the selected file.');
      onToast('error', 'Failed to read file');
    }
  };

  const totalExportRecords =
    entries.length +
    notes.length +
    practiceHistory.length +
    arenaHistory.length +
    savedLibraryErrors.length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
          Customize your workspace preferences, learning languages, intro experience, and local backups.
        </p>
      </div>

      {/* Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Workspace Preferences
          </h3>
          {onResetSettings && (
            <button
              type="button"
              onClick={onResetSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Settings to Defaults</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="settings-username"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Display Name
            </label>
            <input
              id="settings-username"
              type="text"
              maxLength={40}
              value={settings.userName}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  userName: e.target.value,
                })
              }
              placeholder="Programmer"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <div>
            <label
              htmlFor="settings-default-lang"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Default Programming Language
            </label>
            <select
              id="settings-default-lang"
              value={settings.defaultLanguage}
              onChange={(e) => {
                const nextDefault = e.target.value as ProgrammingLanguage;
                const nextSelected = selectedLanguages.includes(nextDefault)
                  ? selectedLanguages
                  : [...selectedLanguages, nextDefault];
                onUpdateSettings({
                  ...settings,
                  defaultLanguage: nextDefault,
                  selectedLanguages: nextSelected,
                });
                onToast('success', `Default language set to ${nextDefault}`);
              }}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            >
              {ALL_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Focus Languages (shown in My Learning Profile)
          </span>
          <div className="flex flex-wrap gap-2">
            {ALL_LANGUAGES.map((lang) => {
              const active = selectedLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleToggleLanguage(lang)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                    active
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/12 text-[#7C3AED] dark:text-[#A78BFA]'
                      : 'border-slate-200 dark:border-[#24314F] text-slate-600 dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-[#1D2842]'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" />}
                  <span>{lang}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-[#94A3B8]">
            Planned languages not yet active: {PLANNED_LANGUAGE_NAMES.join(', ')}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1">
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Theme Preference
            </span>
            <div className="inline-flex flex-wrap p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-100 dark:bg-[#0B1020]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.theme === 'dark'
                    ? 'bg-white dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] shadow-xs'
                    : 'text-slate-600 dark:text-[#94A3B8]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.theme === 'light'
                    ? 'bg-white dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] shadow-xs'
                    : 'text-slate-600 dark:text-[#94A3B8]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: 'system' })}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.theme === 'system'
                    ? 'bg-white dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] shadow-xs'
                    : 'text-slate-600 dark:text-[#94A3B8]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>System</span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Motion Preference
            </span>
            <div className="inline-flex flex-wrap p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-100 dark:bg-[#0B1020]">
              {(
                [
                  { id: 'auto', label: 'Auto (System)' },
                  { id: 'reduce', label: 'Reduced Motion' },
                  { id: 'standard', label: 'Standard Motion' },
                ] as { id: ReducedMotionPreference; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, reducedMotion: opt.id })
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    (settings.reducedMotion ?? 'auto') === opt.id
                      ? 'bg-white dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] shadow-xs'
                      : 'text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1 border-t border-slate-100 dark:border-[#24314F]">
          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Spaced Revision Cadence
            </span>
            <div className="inline-flex flex-wrap p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-100 dark:bg-[#0B1020]">
              {(
                [
                  { id: 'intensive', label: 'Intensive' },
                  { id: 'balanced', label: 'Balanced' },
                  { id: 'relaxed', label: 'Relaxed' },
                ] as { id: RevisionCadence; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, revisionCadence: opt.id })
                  }
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    (settings.revisionCadence ?? 'balanced') === opt.id
                      ? 'bg-white dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] shadow-xs'
                      : 'text-slate-600 dark:text-[#94A3B8]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
              Balanced uses 1, 3, 7, 14, and 30 day review intervals.
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Opening Experience &amp; Walkthrough
            </span>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showIntroOnStartup !== false}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    showIntroOnStartup: e.target.checked,
                  })
                }
                className="accent-[#8B5CF6]"
              />
              <span>Show opening intro on new browser session startup</span>
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#8B5CF6]/20 transition-colors whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
              {onOpenExplainer && (
                <button
                  type="button"
                  onClick={onOpenExplainer}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap"
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Open Hinglish Explainer</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Data Backup & Restore */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Backup &amp; Local Data
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
            All journal entries, debugging notes, practice attempts, arena progress, and quiz scores are saved only in this browser&apos;s localStorage on this device (not synced across browsers or devices). Clearing site data erases stored history unless you export a JSON backup first.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-3">
            <p className="text-slate-500 dark:text-[#94A3B8]">Journal Errors</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
              {entries.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-3">
            <p className="text-slate-500 dark:text-[#94A3B8]">Debugging Notes</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
              {notes.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-3">
            <p className="text-slate-500 dark:text-[#94A3B8]">Practice Attempts</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
              {practiceHistory.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] p-3">
            <p className="text-slate-500 dark:text-[#94A3B8]">Arena Attempts</p>
            <p className="mt-1 font-display text-lg font-bold tabular-nums text-slate-900 dark:text-[#F8FAFC]">
              {arenaHistory.length}
            </p>
          </div>
        </div>

        {importError && (
          <div className="p-3 rounded-lg border border-[#F43F5E]/30 bg-[#F43F5E]/10 text-sm text-[#E11D48] dark:text-[#FB7185]">
            {importError}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              exportAllBugBookDataToJson({
                entries,
                notes,
                practiceHistory,
                arenaHistory,
                completedQuizzes,
                savedLibraryErrors,
                learningMemory,
                settings,
              });
              onToast('success', 'Full BugBook backup exported as JSON');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Full Backup JSON ({totalExportRecords})</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
          >
            <span>Add Sample Entries</span>
          </button>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-[#24314F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#E11D48] dark:text-[#FB7185]">
              Clear All Local Data
            </p>
            <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
              Permanently remove all journal entries, debugging notes, practice history, arena history, quiz scores, and preferences from this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[#F43F5E]/40 text-[#E11D48] dark:text-[#FB7185] hover:bg-[#F43F5E]/10 transition-colors self-start sm:self-auto whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      {/* About BugBook */}
      <section className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-3">
            <BugBookLogo variant="horizontal" showTagline />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                BUGBOOK — A Personal Programming Growth System
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8] max-w-2xl">
                Understand. Remember. Improve. BugBook helps beginner programmers analyze coding errors, organize debugging notes, uncover recurring mistake patterns, practice weak concepts, and sharpen debugging habits.
              </p>
              <p className="mt-3 text-xs font-mono text-slate-500 dark:text-[#94A3B8]">
                Version 2.1.0 · LocalStorage Persistence · Understand. Remember. Improve.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clear All Confirmation */}
      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Local Data?"
        description="This will permanently delete all saved journal entries, debugging notes, practice history, debugging arena history, quiz scores, and settings from your browser. This action cannot be undone unless you exported a JSON backup."
        confirmLabel="Yes, Clear All Data"
        onConfirm={() => {
          setConfirmClearOpen(false);
          onClearAllData();
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {/* Import Merge vs Replace Confirmation */}
      {pendingImport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1020]/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-backup-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingImport(null);
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-6 shadow-xl">
            <h3
              id="import-backup-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]"
            >
              Import BugBook Backup
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8]">
              Backup contains {pendingImport.entries.length} journal{' '}
              {pendingImport.entries.length === 1 ? 'entry' : 'entries'},{' '}
              {pendingImport.notes.length} debugging{' '}
              {pendingImport.notes.length === 1 ? 'note' : 'notes'},{' '}
              {pendingImport.practiceHistory.length} practice attempts, and{' '}
              {pendingImport.arenaHistory.length} arena attempts.
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-[#94A3B8]">
              Merge adds non-duplicate items to your existing data. Replace overwrites current records with this backup.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const data = pendingImport;
                  setPendingImport(null);
                  onImportBackup(data, 'merge');
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#8B5CF6]/40 text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#8B5CF6]/10"
              >
                Merge Backup
              </button>
              <button
                type="button"
                onClick={() => {
                  const data = pendingImport;
                  setPendingImport(null);
                  onImportBackup(data, 'replace');
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#F43F5E] hover:bg-[#E11D48] text-white"
              >
                Replace Existing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
