import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Bug,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileText,
  Link2,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  EmptyStateIllustration,
  JournalIllustration,
} from '../components/BrandIllustrations';
import { CodeBlock } from '../components/CodeBlock';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppPage,
  DebuggingNote,
  JournalEntry,
  JournalStatus,
  ProgrammingLanguage,
} from '../types/bugbook';
import {
  filterDebuggingNotes,
  filterJournalEntries,
} from '../utils/searchFilter';

interface JournalPageProps {
  entries: JournalEntry[];
  notes: DebuggingNote[];
  activeTab?: 'entries' | 'notes';
  onTabChange?: (tab: 'entries' | 'notes') => void;
  viewingEntry: JournalEntry | null;
  onSetViewingEntry: (entry: JournalEntry | null) => void;
  onOpenCreate: () => void;
  onOpenEdit: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onOpenCreateNote: (prefill?: Partial<DebuggingNote>) => void;
  onOpenEditNote: (note: DebuggingNote) => void;
  onDeleteNote: (id: string) => void;
  onScheduleRevision?: (entry: JournalEntry) => void;
  revisionSourceIds?: Set<string>;
  onNavigate: (page: AppPage) => void;
  onToast: (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    description?: string
  ) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({
  entries,
  notes,
  activeTab = 'entries',
  onTabChange,
  viewingEntry,
  onSetViewingEntry,
  onOpenCreate,
  onOpenEdit,
  onDeleteEntry,
  onToggleStatus,
  onOpenCreateNote,
  onOpenEditNote,
  onDeleteNote,
  onScheduleRevision,
  revisionSourceIds,
  onNavigate,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState<
    ProgrammingLanguage | 'All'
  >('All');
  const [statusFilter, setStatusFilter] = useState<JournalStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [tagFilter, setTagFilter] = useState<string>('All');
  const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(null);

  // Notes search & filter state
  const [notesSearch, setNotesSearch] = useState('');
  const [notesLanguageFilter, setNotesLanguageFilter] = useState<
    ProgrammingLanguage | 'All'
  >('All');
  const [pendingDeleteNote, setPendingDeleteNote] =
    useState<DebuggingNote | null>(null);

  useEffect(() => {
    if (!viewingEntry) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pendingDelete) {
        onSetViewingEntry(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingEntry, pendingDelete, onSetViewingEntry]);

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.category.trim()) set.add(e.category.trim());
    });
    return ['All', ...Array.from(set).sort()];
  }, [entries]);

  const uniqueTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      e.tags?.forEach((t) => {
        if (t.trim()) set.add(t.trim());
      });
    });
    return ['All', ...Array.from(set).sort()];
  }, [entries]);

  const filtered = useMemo(
    () =>
      filterJournalEntries(entries, {
        search,
        language: languageFilter,
        status: statusFilter,
        category: categoryFilter,
        tag: tagFilter,
      }),
    [entries, search, languageFilter, statusFilter, categoryFilter, tagFilter]
  );

  const totalCount = entries.length;
  const solvedCount = useMemo(
    () => entries.filter((e) => e.status === 'Solved').length,
    [entries]
  );
  const unsolvedCount = totalCount - solvedCount;

  const hasActiveFilters =
    search.trim() !== '' ||
    languageFilter !== 'All' ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    tagFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setLanguageFilter('All');
    setStatusFilter('All');
    setCategoryFilter('All');
    setTagFilter('All');
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const targetId = pendingDelete.id;
    setPendingDelete(null);
    if (viewingEntry?.id === targetId) {
      onSetViewingEntry(null);
    }
    onDeleteEntry(targetId);
  };

  const filteredNotes = useMemo(
    () =>
      filterDebuggingNotes(notes, {
        search: notesSearch,
        language: notesLanguageFilter,
      }),
    [notes, notesSearch, notesLanguageFilter]
  );

  const entryTitleById = useMemo(
    () => new Map(entries.map((e) => [e.id, e])),
    [entries]
  );

  const linkedNotesForViewing = useMemo(() => {
    if (!viewingEntry) return [];
    return notes.filter((n) => n.linkedJournalEntryId === viewingEntry.id);
  }, [notes, viewingEntry]);

  const confirmDeleteNote = () => {
    if (!pendingDeleteNote) return;
    const targetId = pendingDeleteNote.id;
    setPendingDeleteNote(null);
    onDeleteNote(targetId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="hidden sm:flex items-center justify-center rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 p-2 shrink-0">
            <JournalIllustration className="w-16 h-12" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F8FAFC]">
              My Learning Journal
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#94A3B8]">
              Keep track of your mistakes, fixes, and personal debugging notes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {activeTab === 'notes' ? (
            <button
              type="button"
              onClick={() => onOpenCreateNote()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Debugging Note</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Entry</span>
            </button>
          )}
        </div>
      </div>

      {/* Section Switcher: Error Entries vs Personal Debugging Notes */}
      <div
        className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30]"
        role="tablist"
        aria-label="Journal sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'entries'}
          onClick={() => onTabChange?.('entries')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors tabular-nums ${
            activeTab === 'entries'
              ? 'bg-[#8B5CF6] text-white'
              : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookMarked className="w-3.5 h-3.5" />
          <span>Error Entries ({entries.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'notes'}
          onClick={() => onTabChange?.('notes')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors tabular-nums ${
            activeTab === 'notes'
              ? 'bg-[#8B5CF6] text-white'
              : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Debugging Notes ({notes.length})</span>
        </button>
      </div>

      {activeTab === 'notes' ? (
        <section className="space-y-5">
          {/* Notes Search & Language Filter */}
          <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={notesSearch}
                onChange={(e) => setNotesSearch(e.target.value)}
                placeholder="Search note title, tips, or code snippet..."
                aria-label="Search debugging notes"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', ...SUPPORTED_LANGUAGE_NAMES] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setNotesLanguageFilter(lang)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    notesLanguageFilter === lang
                      ? 'bg-[#8B5CF6] text-white'
                      : 'bg-slate-100 dark:bg-[#0B1020] text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'All' ? 'All Languages' : lang}
                </button>
              ))}
            </div>
          </div>

          {notes.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-12 text-center flex flex-col items-center">
              <EmptyStateIllustration kind="journal" className="w-32 h-24 mb-3" />
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
                No Personal Debugging Notes Yet
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                Save reusable debugging tips, code snippets, and reminders—and optionally link them to your Journal error records.
              </p>
              <button
                type="button"
                onClick={() => onOpenCreateNote()}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Note</span>
              </button>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center">
              <p className="text-sm text-slate-700 dark:text-slate-200">
                No debugging notes match your search or language filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setNotesSearch('');
                  setNotesLanguageFilter('All');
                }}
                className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Reset Notes Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredNotes.map((note) => {
                const linkedEntry = note.linkedJournalEntryId
                  ? entryTitleById.get(note.linkedJournalEntryId)
                  : undefined;

                return (
                  <article
                    key={note.id}
                    className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
                            <span className="font-semibold text-[#8B5CF6] dark:text-[#A78BFA]">
                              {note.language}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>
                              Updated {new Date(note.updatedAt).toLocaleDateString()}
                            </span>
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-[#F8FAFC]">
                            {note.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenEditNote(note)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            aria-label={`Edit note ${note.title}`}
                            title="Edit note"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteNote(note)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            aria-label={`Delete note ${note.title}`}
                            title="Delete note"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {note.tips && (
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                          {note.tips}
                        </p>
                      )}

                      {note.codeSnippet.trim() && (
                        <CodeBlock
                          code={note.codeSnippet}
                          label={`${note.language} Snippet`}
                          onCopySuccess={() =>
                            onToast('info', 'Note snippet copied')
                          }
                        />
                      )}
                    </div>

                    {linkedEntry && (
                      <div className="pt-3 border-t border-slate-100 dark:border-[#24314F] flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-[#94A3B8] truncate">
                          <Link2 className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                          <span className="truncate">
                            Linked: {linkedEntry.title}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onTabChange?.('entries');
                            onSetViewingEntry(linkedEntry);
                          }}
                          className="font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline shrink-0"
                        >
                          Open Entry
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>

      {/* Journal Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Total Entries
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#8B5CF6] dark:text-[#A78BFA]">
            {totalCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Solved Entries
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-emerald-600 dark:text-[#10B981]">
            {solvedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
            Unsolved Entries
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-amber-600 dark:text-[#F59E0B]">
            {unsolvedCount}
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, error, or #tag..."
              aria-label="Search learning journal"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
          </div>

          <select
            value={languageFilter}
            onChange={(e) =>
              setLanguageFilter(e.target.value as ProgrammingLanguage | 'All')
            }
            aria-label="Filter journal by language"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="All">All Languages</option>
            {SUPPORTED_LANGUAGE_NAMES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter journal by category"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as JournalStatus | 'All')
            }
            aria-label="Filter journal by status"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            <option value="All">All Statuses</option>
            <option value="Unsolved">Unsolved</option>
            <option value="Solved">Solved</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter journal by tag"
            className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          >
            {uniqueTags.map((t) => (
              <option key={t} value={t}>
                {t === 'All' ? 'All Tags' : `#${t}`}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-500 dark:text-[#94A3B8] tabular-nums">
              Showing {filtered.length} of {totalCount} entries
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Journal Table / Empty State */}
      {entries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-12 text-center flex flex-col items-center">
          <EmptyStateIllustration kind="journal" className="w-32 h-24 mb-3" />
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F8FAFC]">
            Your Learning Journal is Empty
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
            Your learning journey starts here. Save your first programming error to build your personal knowledge library.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
            >
              <Bug className="w-4 h-4" />
              <span>Analyze Your First Error</span>
            </button>
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Manual Entry</span>
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] p-10 text-center">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            No journal entries match your search or filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-[#8B5CF6] dark:text-[#A78BFA] hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] overflow-hidden">
          {/* Mobile Card Layout */}
          <div className="md:hidden divide-y divide-slate-200 dark:divide-[#24314F]">
            {filtered.map((entry) => (
              <div key={entry.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSetViewingEntry(entry)}
                      className="text-left text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] hover:text-[#7C3AED] dark:hover:text-[#A78BFA] transition-colors"
                    >
                      {entry.title}
                    </button>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#94A3B8]">
                      <span>{entry.language}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{entry.category}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </p>
                    {entry.tags && entry.tags.length > 0 && (
                      <p className="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {entry.tags.map((t) => `#${t}`).join(' · ')}
                      </p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                      entry.status === 'Solved'
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-amber-600 dark:text-[#F59E0B]'
                    }`}
                  >
                    {entry.status === 'Solved' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{entry.status}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(entry.id)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    {entry.status === 'Solved'
                      ? 'Mark Unsolved'
                      : 'Mark Solved'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSetViewingEntry(entry)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label={`View ${entry.title}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenEdit(entry)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      aria-label={`Edit ${entry.title}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(entry)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      aria-label={`Delete ${entry.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#111827]/70 text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                  <th className="py-3.5 px-5">Error Title</th>
                  <th className="py-3.5 px-4">Language</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#24314F] text-sm">
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-[#F8FAFC] max-w-xs">
                      <button
                        type="button"
                        onClick={() => onSetViewingEntry(entry)}
                        className="text-left hover:text-[#7C3AED] dark:hover:text-[#A78BFA] transition-colors truncate block max-w-full"
                      >
                        {entry.title}
                      </button>
                      {entry.tags && entry.tags.length > 0 && (
                        <p className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                          {entry.tags.map((t) => `#${t}`).join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-[#94A3B8] whitespace-nowrap">
                      {entry.language}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-[#94A3B8] whitespace-nowrap">
                      {entry.category}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-[#94A3B8] font-mono text-xs tabular-nums whitespace-nowrap">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          entry.status === 'Solved'
                            ? 'text-emerald-600 dark:text-[#10B981]'
                            : 'text-amber-600 dark:text-[#F59E0B]'
                        }`}
                      >
                        {entry.status === 'Solved' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{entry.status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSetViewingEntry(entry)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-[#60A5FA] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View entry"
                          aria-label={`View ${entry.title}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(entry)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Edit entry"
                          aria-label={`Edit ${entry.title}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleStatus(entry.id)}
                          className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          {entry.status === 'Solved'
                            ? 'Mark Unsolved'
                            : 'Mark Solved'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(entry)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete entry"
                          aria-label={`Delete ${entry.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Entry Detail Modal */}
      {viewingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-entry-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !pendingDelete) {
              onSetViewingEntry(null);
            }
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-[#24314F]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
                  <span>{viewingEntry.language}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{viewingEntry.category}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span
                    className={
                      viewingEntry.status === 'Solved'
                        ? 'text-emerald-600 dark:text-[#10B981]'
                        : 'text-amber-600 dark:text-[#F59E0B]'
                    }
                  >
                    {viewingEntry.status}
                  </span>
                </p>
                <h3
                  id="view-entry-title"
                  className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-[#F8FAFC]"
                >
                  {viewingEntry.title}
                </h3>
                {viewingEntry.tags && viewingEntry.tags.length > 0 && (
                  <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                    Tags: {viewingEntry.tags.map((t) => `#${t}`).join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSetViewingEntry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close entry details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {viewingEntry.errorMessage && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8] mb-1.5">
                    Error Message
                  </h4>
                  <pre className="p-3.5 rounded-lg border border-red-500/25 bg-slate-900 dark:bg-[#0B1020] text-red-300 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                    {viewingEntry.errorMessage}
                  </pre>
                </div>
              )}

              {viewingEntry.codeSnippet && (
                <CodeBlock
                  code={viewingEntry.codeSnippet}
                  label={`${viewingEntry.language} Code Snippet`}
                  onCopySuccess={() => onToast('info', 'Code snippet copied')}
                />
              )}

              {viewingEntry.explanation && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Explanation
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {viewingEntry.explanation}
                  </p>
                </div>
              )}

              {viewingEntry.solution && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Solution
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {viewingEntry.solution}
                  </p>
                </div>
              )}

              {viewingEntry.personalNote && (
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-[#24314F]">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Personal Learning Note
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {viewingEntry.personalNote}
                  </p>
                </div>
              )}

              {/* Linked Debugging Notes */}
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-[#24314F] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-[#94A3B8]">
                    Linked Debugging Notes ({linkedNotesForViewing.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewingEntry;
                      onSetViewingEntry(null);
                      onOpenCreateNote({
                        language: target.language,
                        linkedJournalEntryId: target.id,
                        title: `Tip for ${target.title}`,
                      });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Debugging Note</span>
                  </button>
                </div>

                {linkedNotesForViewing.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                    No debugging notes linked to this error yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {linkedNotesForViewing.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-[#F8FAFC]">
                            {n.title}
                          </p>
                          {n.tips && (
                            <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8] line-clamp-2">
                              {n.tips}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onSetViewingEntry(null);
                            onTabChange?.('notes');
                            onOpenEditNote(n);
                          }}
                          className="text-xs font-medium text-[#8B5CF6] dark:text-[#A78BFA] hover:underline shrink-0"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                Recorded {new Date(viewingEntry.createdAt).toLocaleString()} · Updated{' '}
                {new Date(viewingEntry.updatedAt).toLocaleString()}
              </p>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-[#24314F] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(viewingEntry)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {onScheduleRevision && (
                  <button
                    type="button"
                    onClick={() => onScheduleRevision(viewingEntry)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/10 transition-colors"
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>
                      {revisionSourceIds?.has(viewingEntry.id)
                        ? 'Update Revision'
                        : 'Add to Revision'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleStatus(viewingEntry.id)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#24314F] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {viewingEntry.status === 'Solved'
                    ? 'Mark as Unsolved'
                    : 'Mark as Solved'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingEntry;
                    onSetViewingEntry(null);
                    onOpenEdit(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Entry</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* Delete Entry Confirmation */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Journal Entry?"
        description={`Are you sure you want to permanently remove "${pendingDelete?.title ?? ''}" from your Learning Journal?`}
        confirmLabel="Delete Entry"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Delete Note Confirmation */}
      <ConfirmDialog
        open={Boolean(pendingDeleteNote)}
        title="Delete Debugging Note?"
        description={`Are you sure you want to permanently delete "${pendingDeleteNote?.title ?? ''}"?`}
        confirmLabel="Delete Note"
        onConfirm={confirmDeleteNote}
        onCancel={() => setPendingDeleteNote(null)}
      />
    </div>
  );
};
