import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { AIMentorPage } from './pages/AIMentorPage';
import { AdvancedDebuggingLabPage } from './pages/AdvancedDebuggingLabPage';
import { DashboardPage } from './pages/DashboardPage';
import { DebuggingArenaPage } from './pages/DebuggingArenaPage';
import { ErrorAnalyzerPage } from './pages/ErrorAnalyzerPage';
import { ErrorLibraryPage } from './pages/ErrorLibraryPage';
import { JournalPage } from './pages/JournalPage';
import { LearnPage } from './pages/LearnPage';
import { MistakePatternsPage } from './pages/MistakePatternsPage';
import { PracticePage } from './pages/PracticePage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { DebuggingNoteModal } from './components/DebuggingNoteModal';


import { ExplainerStoryboardModal } from './components/ExplainerStoryboardModal';
import { IntroSequence } from './components/IntroSequence';
import { JournalEntryModal } from './components/JournalEntryModal';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { TopHeader } from './components/TopHeader';
import { ERROR_LIBRARY } from './data/errorLibrary';
import { LEARNING_PATHS } from './data/learningPaths';
import { LESSONS } from './data/lessons';
import { PRACTICE_QUESTIONS } from './data/practiceQuestions';










import {
  AppNotification,
  AppPage,
  AppSettings,
  ArenaAttemptRecord,
  CompletedQuizRecord,
  DebuggingNote,
  ErrorKnowledgeItem,
  JournalEntry,
  JournalStatus,
  LearningMemoryState,
  LessonItem,
  PracticeAttemptRecord,
  PracticeMode,
  ProgrammingLanguage,
  RevisionOutcome,
  ToastMessage,
} from './types/bugbook';
import {
  appendArenaAttempt,
  computeArenaStats,
  loadArenaHistory,
  saveArenaHistory,
} from './utils/arenaStorage';
import { FullBackupValidationResult } from './utils/exportImport';
import {
  buildSampleEntries,
  clearAllBugBookData,
  createEntryId,
  DEFAULT_SETTINGS,
  loadCompletedQuizzes,
  loadJournalEntries,
  loadReadNotificationIds,
  loadSettings,
  resetSettingsToDefaults,
  saveCompletedQuiz,
  saveCompletedQuizzesMap,
  saveJournalEntries,
  saveReadNotificationIds,
  saveSettings,
} from './utils/journalStorage';
import { createUniqueId } from './utils/id';
import {
  addLearningGoal,
  appendMemoryEvent,
  clearLearningMemory,
  DEFAULT_LEARNING_MEMORY,
  isRevisionItemDue,
  loadLearningMemory,
  mergeLearningMemoryStates,
  recordRevisionReview,
  removeLearningGoal,
  saveLearningMemory,
  scheduleRevisionItem,
  toggleLearningGoal,
  togglePathStepCompleted,
} from './utils/learningMemoryStorage';
import {
  computeLearningProfile,
  computeWeeklyReports,
} from './utils/learningProfile';
import {
  loadSavedLibraryErrors,
  saveAnalyzedErrorToLibrary,
  saveSavedLibraryErrors,
} from './utils/libraryStorage';
import {
  createNoteId,
  loadDebuggingNotes,
  sanitizeOrphanedNoteLinks,
  saveDebuggingNotes,
} from './utils/notesStorage';
import {
  computePracticeStats,
  loadPracticeHistory,
  savePracticeHistory,
  upsertPracticeAttempt,
} from './utils/practiceStorage';
import {
  calculateUnifiedStreakDays,
  computeJournalStatistics,
} from './utils/statistics';
import {
  clearIntroSeenThisSession,
  hasSeenIntroThisSession,
  markIntroSeenThisSession,
  resolveEffectiveTheme,
  resolveReducedMotion,
} from './utils/introSession';

const PAGE_TITLES: Record<AppPage, string> = {
  dashboard: 'Dashboard',
  analyzer: 'Error Analyzer',
  library: 'Error Library',
  journal: 'My Learning Journal',
  progress: 'My Progress',
  patterns: 'Mistake Patterns',
  practice: 'Practice Studio',
  mentor: 'AI Mentor',
  debuglab: 'Advanced Debugging Lab',
  arena: 'Debugging Arena',
  learn: 'Learn Programming',
  settings: 'Settings',
};

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [introOpen, setIntroOpen] = useState<boolean>(
    () => settings.showIntroOnStartup !== false && !hasSeenIntroThisSession()
  );
  const [explainerOpen, setExplainerOpen] = useState(false);

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadJournalEntries()
  );
  const [completedQuizzes, setCompletedQuizzes] = useState<
    Record<string, CompletedQuizRecord>
  >(() => loadCompletedQuizzes());
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() =>
    loadReadNotificationIds()
  );
  const [practiceHistory, setPracticeHistory] = useState<
    PracticeAttemptRecord[]
  >(() => loadPracticeHistory());
  const [arenaHistory, setArenaHistory] = useState<ArenaAttemptRecord[]>(() =>
    loadArenaHistory()
  );
  const [notes, setNotes] = useState<DebuggingNote[]>(() =>
    sanitizeOrphanedNoteLinks(
      loadDebuggingNotes(),
      new Set(journalEntries.map((e) => e.id))
    )
  );
  const [savedLibraryErrors, setSavedLibraryErrors] = useState<
    ErrorKnowledgeItem[]
  >(() => loadSavedLibraryErrors());
  const [learningMemory, setLearningMemory] = useState<LearningMemoryState>(() =>
    loadLearningMemory()
  );

  // Cross-page contextual selections
  const [journalTab, setJournalTab] = useState<'entries' | 'notes'>('entries');
  const [selectedLibraryError, setSelectedLibraryError] =
    useState<ErrorKnowledgeItem | null>(null);
  const [analyzerPrefill, setAnalyzerPrefill] =
    useState<ErrorKnowledgeItem | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);
  const [focusedPathLanguage, setFocusedPathLanguage] =
    useState<ProgrammingLanguage | null>(null);
  const [viewingJournalEntry, setViewingJournalEntry] =
    useState<JournalEntry | null>(null);
  const [practiceInitialConfig, setPracticeInitialConfig] = useState<{
    mode: PracticeMode;
    language: ProgrammingLanguage | 'All';
    topic: string;
  } | null>(null);

  // Journal Create/Edit Modal state
  const [journalModalOpen, setJournalModalOpen] = useState(false);
  const [journalModalMode, setJournalModalMode] = useState<'create' | 'edit'>('create');
  const [journalModalInitial, setJournalModalInitial] = useState<
    Partial<JournalEntry> | undefined
  >(undefined);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);

  // Debugging Note Create/Edit Modal state
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteModalMode, setNoteModalMode] = useState<'create' | 'edit'>('create');
  const [noteModalInitial, setNoteModalInitial] = useState<
    Partial<DebuggingNote> | undefined
  >(undefined);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (
      type: ToastMessage['type'],
      title: string,
      description?: string
    ) => {
      const id = createUniqueId('toast');
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme (dark / light / system) and reduced-motion preference on <html>
  useEffect(() => {
    const root = document.documentElement;
    const applyAppearance = () => {
      const effectiveTheme = resolveEffectiveTheme(settings.theme);
      root.classList.toggle('dark', effectiveTheme === 'dark');
      const reduce = resolveReducedMotion(settings.reducedMotion ?? 'auto');
      root.classList.toggle('bb-reduce-motion', reduce);
    };

    applyAppearance();
    saveSettings(settings);

    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const colorMq = window.matchMedia('(prefers-color-scheme: light)');
      const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      colorMq.addEventListener?.('change', applyAppearance);
      motionMq.addEventListener?.('change', applyAppearance);
      return () => {
        colorMq.removeEventListener?.('change', applyAppearance);
        motionMq.removeEventListener?.('change', applyAppearance);
      };
    }
    return undefined;
  }, [settings]);

  // Persist journal entries whenever updated
  useEffect(() => {
    const ok = saveJournalEntries(journalEntries);
    if (!ok) {
      pushToast(
        'error',
        'Could not save to LocalStorage',
        'Browser storage may be full or restricted.'
      );
    }
  }, [journalEntries, pushToast]);

  // Persist practice history whenever updated
  useEffect(() => {
    const ok = savePracticeHistory(practiceHistory);
    if (!ok) {
      pushToast(
        'error',
        'Could not save practice history',
        'Browser storage may be full or restricted.'
      );
    }
  }, [practiceHistory, pushToast]);

  // Persist debugging arena history whenever updated
  useEffect(() => {
    const ok = saveArenaHistory(arenaHistory);
    if (!ok) {
      pushToast(
        'error',
        'Could not save debugging arena history',
        'Browser storage may be full or restricted.'
      );
    }
  }, [arenaHistory, pushToast]);

  // Persist debugging notes whenever updated
  useEffect(() => {
    const ok = saveDebuggingNotes(notes);
    if (!ok) {
      pushToast(
        'error',
        'Could not save debugging notes',
        'Browser storage may be full or restricted.'
      );
    }
  }, [notes, pushToast]);

  // Persist user-saved Error Library items whenever updated
  useEffect(() => {
    const ok = saveSavedLibraryErrors(savedLibraryErrors);
    if (!ok) {
      pushToast(
        'error',
        'Could not save Error Library entries',
        'Browser storage may be full or restricted.'
      );
    }
  }, [savedLibraryErrors, pushToast]);

  // Persist learning memory whenever updated
  useEffect(() => {
    const ok = saveLearningMemory(learningMemory);
    if (!ok) {
      pushToast(
        'error',
        'Could not save learning memory',
        'Browser storage may be full or restricted.'
      );
    }
  }, [learningMemory, pushToast]);

  const allLibraryItems = useMemo(
    () => [...savedLibraryErrors, ...ERROR_LIBRARY],
    [savedLibraryErrors]
  );

  const stats = useMemo(
    () => computeJournalStatistics(journalEntries),
    [journalEntries]
  );

  const unifiedStreakDays = useMemo(
    () =>
      calculateUnifiedStreakDays({
        entries: journalEntries,
        practiceHistory,
        arenaHistory,
        notes,
        learningMemory,
      }),
    [arenaHistory, journalEntries, learningMemory, notes, practiceHistory]
  );

  const revisionSourceIds = useMemo(
    () =>
      new Set(
        learningMemory.revisionItems
          .map((item) => item.sourceId)
          .filter((id): id is string => Boolean(id))
      ),
    [learningMemory.revisionItems]
  );

  const practiceStats = useMemo(
    () => computePracticeStats(practiceHistory),
    [practiceHistory]
  );

  const arenaStats = useMemo(
    () => computeArenaStats(arenaHistory),
    [arenaHistory]
  );

  const learningProfile = useMemo(
    () =>
      computeLearningProfile({
        settings,
        entries: journalEntries,
        practiceHistory,
        arenaHistory,
        notes,
        completedQuizzes,
        stats,
      }),
    [
      settings,
      journalEntries,
      practiceHistory,
      arenaHistory,
      notes,
      completedQuizzes,
      stats,
    ]
  );

  const weeklyReports = useMemo(
    () =>
      computeWeeklyReports({
        entries: journalEntries,
        practiceHistory,
        arenaHistory,
        notes,
      }),
    [journalEntries, practiceHistory, arenaHistory, notes]
  );

  // Real data-driven learning reminders / notifications
  const notifications: AppNotification[] = useMemo(() => {
    const list: AppNotification[] = [];
    if (journalEntries.length === 0) {
      list.push({
        id: 'notif-start',
        title: 'Analyze your first coding error',
        description:
          'Paste any error or code snippet across 9 supported languages in Error Analyzer to get a plain-English explanation.',
        timestamp: new Date().toISOString(),
        read: readNotificationIds.includes('notif-start'),
        targetPage: 'analyzer',
      });
    }
    if (stats.unsolvedErrors > 0) {
      const id = `notif-unsolved-${stats.unsolvedErrors}`;
      list.push({
        id,
        title: `${stats.unsolvedErrors} unsolved ${
          stats.unsolvedErrors === 1 ? 'error' : 'errors'
        } in your journal`,
        description: 'Review open mistakes and mark them as Solved once fixed.',
        timestamp: new Date().toISOString(),
        read: readNotificationIds.includes(id),
        targetPage: 'journal',
      });
    }
    const unlockedCount = stats.achievements.filter((a) => a.unlocked).length;
    if (unlockedCount > 0) {
      const id = `notif-ach-${unlockedCount}`;
      list.push({
        id,
        title: `${unlockedCount} learning ${
          unlockedCount === 1 ? 'achievement' : 'achievements'
        } unlocked`,
        description: 'Check My Progress to review your debugging milestones.',
        timestamp: new Date().toISOString(),
        read: readNotificationIds.includes(id),
        targetPage: 'progress',
      });
    }
    const dueCount = learningMemory.revisionItems.filter((item) =>
      isRevisionItemDue(item)
    ).length;
    if (dueCount > 0) {
      const id = `notif-rev-${dueCount}`;
      list.push({
        id,
        title: `${dueCount} spaced revision ${dueCount === 1 ? 'item' : 'items'} due`,
        description: 'Review your scheduled errors in My Progress to strengthen retention.',
        timestamp: new Date().toISOString(),
        read: readNotificationIds.includes(id),
        targetPage: 'progress',
      });
    }
    return list;
  }, [
    journalEntries.length,
    learningMemory.revisionItems,
    stats.unsolvedErrors,
    stats.achievements,
    readNotificationIds,
  ]);

  const handleMarkAllNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const merged = Array.from(new Set([...readNotificationIds, ...allIds]));
    setReadNotificationIds(merged);
    saveReadNotificationIds(merged);
  };

  const handleNavigate = (page: AppPage) => {
    setActivePage(page);
    if (page !== 'library') {
      setSelectedLibraryError(null);
    }
    if (page !== 'learn') {
      setSelectedLesson(null);
    }
    if (page !== 'journal') {
      setViewingJournalEntry(null);
    }
  };

  const handleOpenCreateModal = (prefill?: Partial<JournalEntry>) => {
    setJournalModalMode('create');
    setEditingEntryId(null);
    setJournalModalInitial(prefill);
    setJournalModalOpen(true);
  };

  const handleOpenEditModal = (entry: JournalEntry) => {
    setJournalModalMode('edit');
    setEditingEntryId(entry.id);
    setJournalModalInitial(entry);
    setJournalModalOpen(true);
  };

  const handleSaveModalEntry = (data: {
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
  }) => {
    const nowIso = new Date().toISOString();

    if (journalModalMode === 'edit' && editingEntryId) {
      const existingTarget = journalEntries.find((item) => item.id === editingEntryId);
      if (existingTarget) {
        const updatedTarget: JournalEntry = {
          ...existingTarget,
          ...data,
          updatedAt: nowIso,
        };
        setJournalEntries((prev) =>
          prev.map((item) => (item.id === editingEntryId ? updatedTarget : item))
        );
        if (viewingJournalEntry?.id === editingEntryId) {
          setViewingJournalEntry(updatedTarget);
        }
        pushToast('success', 'Journal entry updated', data.title);
      }
    } else {
      const normalizedTitle = data.title.trim().toLowerCase();
      const normalizedMsg = data.errorMessage.trim().toLowerCase();
      const normalizedCode = data.codeSnippet.trim();

      const duplicate = journalEntries.find(
        (existing) =>
          existing.language === data.language &&
          existing.title.trim().toLowerCase() === normalizedTitle &&
          existing.errorMessage.trim().toLowerCase() === normalizedMsg &&
          existing.codeSnippet.trim() === normalizedCode
      );

      if (duplicate) {
        pushToast(
          'warning',
          'Already in Learning Journal',
          'A matching entry with this title, message, and code already exists.'
        );
        setJournalModalOpen(false);
        return;
      }

      const newEntry: JournalEntry = {
        id: createEntryId(),
        ...data,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setJournalEntries((prev) => [newEntry, ...prev]);
      setLearningMemory((prev) =>
        appendMemoryEvent(prev, {
          type: 'journal-saved',
          language: newEntry.language,
          topic: newEntry.category,
          title: `Logged error: ${newEntry.title}`,
          markStudiedTopic: true,
        })
      );
      pushToast('success', 'Saved to Learning Journal', data.title);
    }

    setJournalModalOpen(false);
  };

  const handleDeleteEntry = (id: string) => {
    setJournalEntries((prev) => prev.filter((e) => e.id !== id));
    if (viewingJournalEntry?.id === id) {
      setViewingJournalEntry(null);
    }
    setNotes((prev) =>
      prev.map((n) =>
        n.linkedJournalEntryId === id
          ? { ...n, linkedJournalEntryId: undefined }
          : n
      )
    );
    pushToast('info', 'Journal entry deleted');
  };

  const handleOpenCreateNote = (prefill?: Partial<DebuggingNote>) => {
    setNoteModalMode('create');
    setEditingNoteId(null);
    setNoteModalInitial(prefill);
    setNoteModalOpen(true);
  };

  const handleOpenEditNote = (note: DebuggingNote) => {
    setNoteModalMode('edit');
    setEditingNoteId(note.id);
    setNoteModalInitial(note);
    setNoteModalOpen(true);
  };

  const handleSaveNote = (data: {
    title: string;
    language: ProgrammingLanguage;
    tips: string;
    codeSnippet: string;
    linkedJournalEntryId?: string;
  }) => {
    const nowIso = new Date().toISOString();

    if (noteModalMode === 'edit' && editingNoteId) {
      setNotes((prev) =>
        prev.map((item) =>
          item.id === editingNoteId
            ? {
                ...item,
                ...data,
                updatedAt: nowIso,
              }
            : item
        )
      );
      pushToast('success', 'Debugging note updated', data.title);
    } else {
      const duplicate = notes.find(
        (existing) =>
          existing.language === data.language &&
          existing.title.trim().toLowerCase() === data.title.trim().toLowerCase() &&
          existing.tips.trim().toLowerCase() === data.tips.trim().toLowerCase()
      );
      if (duplicate) {
        pushToast(
          'warning',
          'Note already exists',
          'A debugging note with this title, language, and tips is already saved.'
        );
        setNoteModalOpen(false);
        return;
      }

      const newNote: DebuggingNote = {
        id: createNoteId(),
        ...data,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setNotes((prev) => [newNote, ...prev]);
      pushToast('success', 'Debugging note saved', data.title);
    }

    setNoteModalOpen(false);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    pushToast('info', 'Debugging note deleted');
  };

  const handleToggleEntryStatus = (id: string) => {
    const target = journalEntries.find((entry) => entry.id === id);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const nextStatus: JournalStatus = target.status === 'Solved' ? 'Unsolved' : 'Solved';
    const updatedEntry: JournalEntry = {
      ...target,
      status: nextStatus,
      updatedAt: nowIso,
    };

    setJournalEntries((prev) =>
      prev.map((entry) => (entry.id === id ? updatedEntry : entry))
    );
    if (viewingJournalEntry?.id === id) {
      setViewingJournalEntry(updatedEntry);
    }
    pushToast('success', `Marked as ${nextStatus}`);
  };

  const handleLoadSampleData = () => {
    const samples = buildSampleEntries();
    const existingSignatures = new Set(
      journalEntries.map(
        (e) =>
          `${e.language}::${e.title.trim().toLowerCase()}::${e.errorMessage
            .trim()
            .toLowerCase()}::${e.codeSnippet.trim()}`
      )
    );
    const additions = samples.filter((s) => {
      const sig = `${s.language}::${s.title.trim().toLowerCase()}::${s.errorMessage
        .trim()
        .toLowerCase()}::${s.codeSnippet.trim()}`;
      return !existingSignatures.has(sig);
    });

    if (additions.length === 0) {
      pushToast(
        'info',
        'Sample entries already loaded',
        'All starter sample errors are already in your Learning Journal.'
      );
      return;
    }

    setJournalEntries((prev) => [...additions, ...prev]);
    pushToast(
      'success',
      `Added ${additions.length} sample journal ${
        additions.length === 1 ? 'entry' : 'entries'
      }`
    );
  };

  const handleImportBackup = (
    backup: FullBackupValidationResult,
    mode: 'replace' | 'merge'
  ) => {
    if (mode === 'replace') {
      const validEntryIds = new Set(backup.entries.map((e) => e.id));
      const sanitizedNotes = backup.notes.map((n) =>
        n.linkedJournalEntryId && !validEntryIds.has(n.linkedJournalEntryId)
          ? { ...n, linkedJournalEntryId: undefined }
          : n
      );
      const sortedArena = [...backup.arenaHistory]
        .sort(
          (a, b) =>
            new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime()
        )
        .slice(0, 500);

      setJournalEntries(backup.entries);
      setNotes(sanitizedNotes);
      setPracticeHistory(backup.practiceHistory.slice(0, 500));
      setArenaHistory(sortedArena);
      setSavedLibraryErrors(backup.savedLibraryErrors ?? []);

      const nextQuizzes = backup.completedQuizzes ?? {};
      setCompletedQuizzes(nextQuizzes);
      saveCompletedQuizzesMap(nextQuizzes);

      if (backup.learningMemory) {
        setLearningMemory(backup.learningMemory);
      } else {
        setLearningMemory(DEFAULT_LEARNING_MEMORY);
      }

      if (backup.settings) {
        setSettings(backup.settings);
      }
      setViewingJournalEntry(null);
      pushToast(
        'success',
        'Backup restored',
        `Loaded ${backup.entries.length} errors and ${sanitizedNotes.length} notes.`
      );
      return;
    }

    // Merge mode with duplicate prevention & linked note ID preservation
    const existingEntryIds = new Set(journalEntries.map((e) => e.id));
    const entrySignatures = new Map<string, string>();
    for (const e of journalEntries) {
      const sig = `${e.language}::${e.title.trim().toLowerCase()}::${e.errorMessage
        .trim()
        .toLowerCase()}::${e.codeSnippet.trim()}`;
      entrySignatures.set(sig, e.id);
    }

    const remappedEntryIds = new Map<string, string>();
    const entryAdditions: JournalEntry[] = [];
    for (const item of backup.entries) {
      const sig = `${item.language}::${item.title
        .trim()
        .toLowerCase()}::${item.errorMessage
        .trim()
        .toLowerCase()}::${item.codeSnippet.trim()}`;
      const existingMatchId = entrySignatures.get(sig);
      if (existingMatchId) {
        remappedEntryIds.set(item.id, existingMatchId);
        continue;
      }
      const nextId = existingEntryIds.has(item.id) ? createEntryId() : item.id;
      existingEntryIds.add(nextId);
      entrySignatures.set(sig, nextId);
      remappedEntryIds.set(item.id, nextId);
      entryAdditions.push(nextId === item.id ? item : { ...item, id: nextId });
    }

    const existingNoteIds = new Set(notes.map((n) => n.id));
    const noteSignatures = new Set(
      notes.map(
        (n) =>
          `${n.language}::${n.title.trim().toLowerCase()}::${n.tips
            .trim()
            .toLowerCase()}`
      )
    );
    const noteAdditions: DebuggingNote[] = [];
    for (const item of backup.notes) {
      const sig = `${item.language}::${item.title
        .trim()
        .toLowerCase()}::${item.tips.trim().toLowerCase()}`;
      if (noteSignatures.has(sig)) continue;
      noteSignatures.add(sig);
      const nextId = existingNoteIds.has(item.id) ? createNoteId() : item.id;
      existingNoteIds.add(nextId);
      const mappedLink = item.linkedJournalEntryId
        ? remappedEntryIds.get(item.linkedJournalEntryId) ??
          item.linkedJournalEntryId
        : undefined;
      const linkedJournalEntryId =
        mappedLink && existingEntryIds.has(mappedLink) ? mappedLink : undefined;

      noteAdditions.push({
        ...item,
        id: nextId,
        linkedJournalEntryId,
      });
    }

    if (entryAdditions.length > 0) {
      setJournalEntries((prev) => [...entryAdditions, ...prev]);
    }
    if (noteAdditions.length > 0) {
      setNotes((prev) => [...noteAdditions, ...prev]);
    }

    if (backup.practiceHistory.length > 0) {
      setPracticeHistory((prev) => {
        let next = prev;
        for (const item of backup.practiceHistory) {
          next = upsertPracticeAttempt(next, item);
        }
        return next;
      });
    }

    if (backup.arenaHistory.length > 0) {
      setArenaHistory((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const additions = backup.arenaHistory.filter(
          (a) => !existingIds.has(a.id)
        );
        return [...additions, ...prev]
          .sort(
            (a, b) =>
              new Date(b.attemptedAt).getTime() -
              new Date(a.attemptedAt).getTime()
          )
          .slice(0, 500);
      });
    }

    if (backup.completedQuizzes) {
      setCompletedQuizzes((prev) => {
        const merged = { ...prev };
        for (const [lessonId, quiz] of Object.entries(backup.completedQuizzes!)) {
          if (!merged[lessonId] || quiz.score >= merged[lessonId].score) {
            merged[lessonId] = quiz;
          }
        }
        saveCompletedQuizzesMap(merged);
        return merged;
      });
    }

    if (backup.savedLibraryErrors && backup.savedLibraryErrors.length > 0) {
      setSavedLibraryErrors((prev) => {
        let next = prev;
        const pool = [...prev, ...ERROR_LIBRARY];
        for (const item of backup.savedLibraryErrors!) {
          const outcome = saveAnalyzedErrorToLibrary(next, pool, {
            name: item.name,
            language: item.language,
            category: item.category,
            difficulty: item.difficulty,
            topic: item.topic,
            errorType: item.errorType,
            severity: item.severity,
            shortExplanation: item.shortExplanation,
            definition: item.definition,
            simpleExplanation: item.simpleExplanation,
            commonCauses: item.commonCauses,
            incorrectCode: item.incorrectCode,
            correctedCode: item.correctedCode,
            stepByStepSolution: item.stepByStepSolution,
            preventionTips: item.preventionTips,
            learningTip: item.learningTip,
            relatedConcept: item.relatedConcept,
            matchPatterns: item.matchPatterns ?? [],
            relatedErrorIds: item.relatedErrorIds ?? [],
          });
          if (!outcome.isDuplicate) {
            next = outcome.nextSavedItems;
            pool.unshift(outcome.savedItem);
          }
        }
        return next;
      });
    }

    if (backup.learningMemory) {
      setLearningMemory((prev) =>
        mergeLearningMemoryStates(prev, backup.learningMemory!)
      );
    }

    pushToast(
      'success',
      'Backup merged cleanly',
      `Added ${entryAdditions.length} errors and ${noteAdditions.length} notes (duplicates skipped).`
    );
  };

  const handleClearAllData = () => {
    clearAllBugBookData();
    clearLearningMemory();
    setJournalEntries([]);
    setNotes([]);
    setPracticeHistory([]);
    setArenaHistory([]);
    setSavedLibraryErrors([]);
    setCompletedQuizzes({});
    setReadNotificationIds([]);
    setLearningMemory(DEFAULT_LEARNING_MEMORY);
    setViewingJournalEntry(null);
    setSelectedLibraryError(null);
    setJournalTab('entries');
    setSettings(DEFAULT_SETTINGS);
    pushToast('info', 'All local BugBook data cleared');
  };

  const handleSaveAnalyzedToLibrary = useCallback(
    (candidate: Omit<ErrorKnowledgeItem, 'id' | 'isCustomSaved' | 'savedAt'>) => {
      const outcome = saveAnalyzedErrorToLibrary(
        savedLibraryErrors,
        allLibraryItems,
        candidate
      );
      if (outcome.isDuplicate) {
        pushToast(
          'info',
          'Already in Error Library',
          `"${outcome.savedItem.name}" with this snippet is already in the Error Library.`
        );
        return;
      }
      setSavedLibraryErrors(outcome.nextSavedItems);
      pushToast(
        'success',
        'Saved to Error Library',
        `${outcome.savedItem.language}: ${outcome.savedItem.name}`
      );
    },
    [allLibraryItems, pushToast, savedLibraryErrors]
  );

  const handleDeleteSavedLibraryError = useCallback(
    (id: string) => {
      setSavedLibraryErrors((prev) => prev.filter((item) => item.id !== id));
      if (selectedLibraryError?.id === id) {
        setSelectedLibraryError(null);
      }
      pushToast('info', 'Removed saved error from Error Library');
    },
    [pushToast, selectedLibraryError?.id]
  );

  const handleRecordPracticeAttempt = useCallback(
    (attempt: PracticeAttemptRecord) => {
      setPracticeHistory((prev) => upsertPracticeAttempt(prev, attempt));
      setLearningMemory((prev) =>
        appendMemoryEvent(prev, {
          type: 'practice',
          language: attempt.language,
          topic: attempt.topic,
          title: `Practice (${attempt.topic})`,
          outcome: attempt.isCorrect ? 'correct' : 'incorrect',
          markStudiedTopic: true,
        })
      );
    },
    []
  );

  const handleClearAnalyzerPrefill = useCallback(() => {
    setAnalyzerPrefill(null);
  }, []);

  const handleClearPracticeInitialSelection = useCallback(() => {
    setPracticeInitialConfig(null);
  }, []);

  const handleRecordArenaAttempt = useCallback(
    (attempt: ArenaAttemptRecord) => {
      setArenaHistory((prev) => appendArenaAttempt(prev, attempt));
      setLearningMemory((prev) =>
        appendMemoryEvent(prev, {
          type: 'arena',
          language: attempt.language,
          topic: attempt.topic,
          title: `Arena: ${attempt.topic} (${attempt.difficulty})`,
          outcome: attempt.solved ? 'understood' : 'needs-review',
          markStudiedTopic: true,
        })
      );
    },
    []
  );

  const handleScheduleRevisionFromCandidate = useCallback(
    (candidate: {
      title: string;
      language: ProgrammingLanguage;
      category: string;
      notes?: string;
      sourceErrorId?: string;
      sourceJournalEntryId?: string;
      codeSnippet?: string;
      solution?: string;
    }) => {
      const outcome = scheduleRevisionItem(
        learningMemory,
        {
          sourceType: candidate.sourceJournalEntryId ? 'journal' : 'analyzer',
          sourceId: candidate.sourceJournalEntryId ?? candidate.sourceErrorId,
          language: candidate.language,
          title: candidate.title,
          topic: candidate.category,
          errorCategory: candidate.category,
          codeSnippet: candidate.codeSnippet ?? '',
          explanation: candidate.notes ?? '',
          solution: candidate.solution ?? '',
        },
        settings.revisionCadence ?? 'balanced'
      );
      if (outcome.isDuplicate) {
        pushToast(
          'info',
          'Already in Spaced Revision Queue',
          `"${outcome.item.title}" is already scheduled for review.`
        );
        return;
      }
      setLearningMemory(outcome.nextState);
      pushToast('success', 'Added to Spaced Revision Queue', outcome.item.title);
    },
    [learningMemory, pushToast, settings.revisionCadence]
  );

  const handleReviewRevision = useCallback(
    (revisionId: string, outcome: RevisionOutcome) => {
      setLearningMemory((prev) =>
        recordRevisionReview(
          prev,
          revisionId,
          outcome,
          undefined,
          settings.revisionCadence ?? 'balanced'
        )
      );
      pushToast(
        'success',
        outcome === 'understood'
          ? 'Marked as Understood'
          : outcome === 'improved'
            ? 'Progress saved — scheduled next review'
            : 'Kept in Due Queue for extra practice'
      );
    },
    [pushToast, settings.revisionCadence]
  );

  const handleAddGoal = useCallback(
    (title: string, language: ProgrammingLanguage | 'All', targetTopic?: string) => {
      setLearningMemory((prev) =>
        addLearningGoal(prev, { title, language, targetTopic })
      );
      pushToast('success', 'Learning goal added', title);
    },
    [pushToast]
  );

  const handleToggleGoal = useCallback((goalId: string) => {
    setLearningMemory((prev) => toggleLearningGoal(prev, goalId));
  }, []);

  const handleRemoveGoal = useCallback((goalId: string) => {
    setLearningMemory((prev) => removeLearningGoal(prev, goalId));
  }, []);

  const handleTogglePathStep = useCallback(
    (stepId: string, language: ProgrammingLanguage, topicTitle: string) => {
      setLearningMemory((prev) =>
        togglePathStepCompleted(prev, stepId, language, topicTitle)
      );
    },
    []
  );

  const handleResetLearningMemory = useCallback(() => {
    clearLearningMemory();
    setLearningMemory(DEFAULT_LEARNING_MEMORY);
    pushToast('info', 'Learning Goals & Spaced Revision Queue reset');
  }, [pushToast]);

  const handleResetSettings = useCallback(() => {
    const defaults = resetSettingsToDefaults();
    setSettings(defaults);
    pushToast('info', 'Workspace preferences reset to defaults');
  }, [pushToast]);

  const handleCompleteQuiz = (lessonId: string, score: number, total: number) => {
    const completedAt = new Date().toISOString();
    saveCompletedQuiz(lessonId, score, total, completedAt);
    setCompletedQuizzes((prev) => ({
      ...prev,
      [lessonId]: { score, total, completedAt },
    }));
  };

  const handleCompleteIntro = useCallback(() => {
    markIntroSeenThisSession();
    setIntroOpen(false);
    setActivePage('dashboard');
  }, []);

  const handleSkipIntro = useCallback(() => {
    markIntroSeenThisSession();
    setIntroOpen(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    clearIntroSeenThisSession();
    setIntroOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B1020] text-slate-900 dark:text-[#F8FAFC]">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          pageTitle={PAGE_TITLES[activePage]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          settings={settings}
          onToggleTheme={() =>
            setSettings((prev) => ({
              ...prev,
              theme:
                resolveEffectiveTheme(prev.theme) === 'dark' ? 'light' : 'dark',
            }))
          }
          onNavigate={handleNavigate}
          errorLibrary={allLibraryItems}
          journalEntries={journalEntries}
          debuggingNotes={notes}
          lessons={LESSONS}
          practiceQuestions={PRACTICE_QUESTIONS}
          learningPaths={LEARNING_PATHS}
          onSelectLibraryError={(item) => {
            setSelectedLibraryError(item);
            setActivePage('library');
          }}
          onSelectJournalEntry={(entry) => {
            setViewingJournalEntry(entry);
            setJournalTab('entries');
            setActivePage('journal');
          }}
          onSelectDebuggingNote={() => {
            setViewingJournalEntry(null);
            setJournalTab('notes');
            setActivePage('journal');
          }}
          onSelectLesson={(lesson) => {
            setSelectedLesson(lesson);
            setActivePage('learn');
          }}
          onSelectPracticeTopic={(language, topic) => {
            setPracticeInitialConfig({
              mode: 'topic',
              language,
              topic,
            });
            setActivePage('practice');
          }}
          onSelectLearningPath={(language) => {
            setSelectedLesson(null);
            setFocusedPathLanguage(language);
            setActivePage('learn');
          }}
          notifications={notifications}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={activePage} className="bb-page-enter">
          {activePage === 'dashboard' && (
            <DashboardPage
              userName={settings.userName}
              entries={journalEntries}
              stats={stats}
              practiceStats={practiceStats}
              arenaStats={arenaStats}
              notesCount={notes.length}
              learningMemory={learningMemory}
              unifiedStreakDays={unifiedStreakDays}
              onReviewRevision={handleReviewRevision}
              onOpenExplainer={() => setExplainerOpen(true)}
              onNavigate={handleNavigate}
              onOpenAddJournal={() => handleOpenCreateModal()}
              onOpenNotes={() => {
                setJournalTab('notes');
                setActivePage('journal');
              }}
              onViewEntry={(entry) => {
                setViewingJournalEntry(entry);
                setJournalTab('entries');
                setActivePage('journal');
              }}
              onLoadSampleData={handleLoadSampleData}
              onStartPractice={(cfg) => {
                setPracticeInitialConfig(cfg);
                setActivePage('practice');
              }}
            />
          )}

          {activePage === 'analyzer' && (
            <ErrorAnalyzerPage
              defaultLanguage={settings.defaultLanguage}
              prefillError={analyzerPrefill}
              journalEntries={journalEntries}
              onClearPrefill={handleClearAnalyzerPrefill}
              onSaveToJournal={(prefill) => handleOpenCreateModal(prefill)}
              onSaveToLibrary={handleSaveAnalyzedToLibrary}
              onSaveToRevision={handleScheduleRevisionFromCandidate}
              onOpenJournalEntry={(entry) => {
                setViewingJournalEntry(entry);
                setJournalTab('entries');
                setActivePage('journal');
              }}
              onPracticeSuggested={(lang, topic) => {
                setPracticeInitialConfig({
                  mode: 'topic',
                  language: lang,
                  topic,
                });
                setActivePage('practice');
              }}
              onOpenLibraryError={(item) => {
                setSelectedLibraryError(item);
                setActivePage('library');
              }}
              onBrowseLibrary={() => handleNavigate('library')}
              onToast={pushToast}
            />
          )}

          {activePage === 'library' && (
            <ErrorLibraryPage
              items={allLibraryItems}
              selectedError={selectedLibraryError}
              onSelectError={setSelectedLibraryError}
              onPracticeInAnalyzer={(item) => {
                setAnalyzerPrefill(item);
                setActivePage('analyzer');
              }}
              onSaveToJournal={(item) =>
                handleOpenCreateModal({
                  language: item.language,
                  title: item.name,
                  category: item.category,
                  errorMessage: item.name,
                  codeSnippet: item.incorrectCode,
                  explanation: item.simpleExplanation,
                  solution: item.stepByStepSolution.join(' '),
                })
              }
              onDeleteSavedError={handleDeleteSavedLibraryError}
              onToast={pushToast}
            />
          )}

          {activePage === 'journal' && (
            <JournalPage
              entries={journalEntries}
              notes={notes}
              activeTab={journalTab}
              onTabChange={setJournalTab}
              viewingEntry={viewingJournalEntry}
              onSetViewingEntry={setViewingJournalEntry}
              onOpenCreate={() => handleOpenCreateModal()}
              onOpenEdit={handleOpenEditModal}
              onDeleteEntry={handleDeleteEntry}
              onToggleStatus={handleToggleEntryStatus}
              onOpenCreateNote={handleOpenCreateNote}
              onOpenEditNote={handleOpenEditNote}
              onDeleteNote={handleDeleteNote}
              onScheduleRevision={(entry) =>
                handleScheduleRevisionFromCandidate({
                  title: entry.title,
                  language: entry.language,
                  category: entry.category,
                  notes: entry.explanation,
                  sourceJournalEntryId: entry.id,
                  codeSnippet: entry.codeSnippet,
                  solution: entry.solution,
                })
              }
              revisionSourceIds={revisionSourceIds}
              onNavigate={handleNavigate}
              onToast={pushToast}
            />
          )}

          {activePage === 'progress' && (
            <ProgressPage
              stats={stats}
              entries={journalEntries}
              practiceStats={practiceStats}
              arenaStats={arenaStats}
              practiceHistory={practiceHistory}
              arenaHistory={arenaHistory}
              learningMemory={learningMemory}
              learningProfile={learningProfile}
              weeklyReports={weeklyReports}
              onAddGoal={handleAddGoal}
              onToggleGoal={handleToggleGoal}
              onRemoveGoal={handleRemoveGoal}
              onReviewRevision={handleReviewRevision}
              onResetLearningMemory={handleResetLearningMemory}
              onNavigate={handleNavigate}
            />
          )}

          {activePage === 'patterns' && (
            <MistakePatternsPage
              entries={journalEntries}
              practiceStats={practiceStats}
              onNavigate={handleNavigate}
              onPracticeTopic={(language, topic) => {
                setPracticeInitialConfig({
                  mode: 'topic',
                  language,
                  topic,
                });
                setActivePage('practice');
              }}
              onOpenInJournal={(entry) => {
                setViewingJournalEntry(entry);
                setJournalTab('entries');
                setActivePage('journal');
              }}
              onToggleStatus={handleToggleEntryStatus}
            />
          )}

          {activePage === 'practice' && (
            <PracticePage
              entries={journalEntries}
              practiceHistory={practiceHistory}
              practiceStats={practiceStats}
              initialMode={practiceInitialConfig?.mode}
              initialLanguage={practiceInitialConfig?.language}
              initialTopic={practiceInitialConfig?.topic}
              onClearInitialSelection={handleClearPracticeInitialSelection}
              onRecordAttempt={handleRecordPracticeAttempt}
              onNavigate={handleNavigate}
              onToast={pushToast}
            />
          )}

          {activePage === 'mentor' && <AIMentorPage />}

          {activePage === 'debuglab' && <AdvancedDebuggingLabPage onToast={pushToast} />}

          {activePage === 'arena' && (
            <DebuggingArenaPage
              arenaHistory={arenaHistory}
              arenaStats={arenaStats}
              onRecordAttempt={handleRecordArenaAttempt}
              onToast={pushToast}
            />
          )}

          {activePage === 'learn' && (
            <LearnPage
              lessons={LESSONS}
              selectedLesson={selectedLesson}
              onSelectLesson={setSelectedLesson}
              completedQuizzes={completedQuizzes}
              onCompleteQuiz={handleCompleteQuiz}
              completedPathSteps={learningMemory.completedPathSteps}
              focusedPathLanguage={focusedPathLanguage}
              onClearFocusedPathLanguage={() => setFocusedPathLanguage(null)}
              onTogglePathStep={handleTogglePathStep}
              onStartPracticeTopic={(language, topic) => {
                setPracticeInitialConfig({
                  mode: 'topic',
                  language,
                  topic,
                });
                setActivePage('practice');
              }}
              onOpenLibraryErrorById={(errorId) => {
                const found = allLibraryItems.find((item) => item.id === errorId);
                if (found) {
                  setSelectedLibraryError(found);
                  setActivePage('library');
                }
              }}
              onOpenExplainer={() => setExplainerOpen(true)}
              onToast={pushToast}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage
              settings={settings}
              onUpdateSettings={setSettings}
              onResetSettings={handleResetSettings}
              entries={journalEntries}
              notes={notes}
              practiceHistory={practiceHistory}
              arenaHistory={arenaHistory}
              completedQuizzes={completedQuizzes}
              savedLibraryErrors={savedLibraryErrors}
              learningMemory={learningMemory}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAllData}
              onLoadSampleData={handleLoadSampleData}
              onReplayIntro={handleReplayIntro}
              onOpenExplainer={() => setExplainerOpen(true)}
              onToast={pushToast}
            />
          )}
          </div>
        </main>
      </div>

      {/* Reusable Add/Edit Journal Modal */}
      <JournalEntryModal
        open={journalModalOpen}
        mode={journalModalMode}
        initialData={journalModalInitial}
        defaultLanguage={settings.defaultLanguage}
        onSave={handleSaveModalEntry}
        onClose={() => setJournalModalOpen(false)}
      />

      {/* Reusable Add/Edit Debugging Note Modal */}
      <DebuggingNoteModal
        open={noteModalOpen}
        mode={noteModalMode}
        initialData={noteModalInitial}
        defaultLanguage={settings.defaultLanguage}
        journalEntries={journalEntries}
        onSave={handleSaveNote}
        onClose={() => setNoteModalOpen(false)}
      />

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Cinematic 7-Second Opening Experience */}
      <IntroSequence
        open={introOpen}
        onComplete={handleCompleteIntro}
        onSkip={handleSkipIntro}
        reducedMotionPreference={settings.reducedMotion ?? 'auto'}
      />

      {/* Interactive 50s Hinglish Product Explainer Storyboard */}
      <ExplainerStoryboardModal
        open={explainerOpen}
        onClose={() => setExplainerOpen(false)}
        reducedMotion={resolveReducedMotion(settings.reducedMotion ?? 'auto')}
      />
    </div>
  );
}
