import { isSupportedLanguage, SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  AppSettings,
  ArenaAttemptRecord,
  CompletedQuizRecord,
  DebuggingNote,
  ErrorKnowledgeItem,
  JournalEntry,
  JournalStatus,
  LearningMemoryState,
  PracticeAttemptRecord,
  ProgrammingLanguage,
  ReducedMotionPreference,
  RevisionCadence,
  ThemePreference,
} from '../types/bugbook';
import { isValidArenaAttempt } from './arenaStorage';
import { createEntryId, normalizeTagsList } from './journalStorage';
import { normalizeLearningMemory } from './learningMemoryStorage';
import { isValidSavedLibraryItem } from './libraryStorage';
import { createNoteId } from './notesStorage';
import { isValidPracticeAttempt } from './practiceStorage';

export interface BugBookExportPayload {
  app: 'BugBook';
  version: string;
  exportedAt: string;
  entries: JournalEntry[];
  notes?: DebuggingNote[];
  practiceHistory?: PracticeAttemptRecord[];
  arenaHistory?: ArenaAttemptRecord[];
  completedQuizzes?: Record<string, CompletedQuizRecord>;
  savedLibraryErrors?: ErrorKnowledgeItem[];
  learningMemory?: LearningMemoryState;
  settings?: AppSettings;
}

export function exportAllBugBookDataToJson(data: {
  entries: JournalEntry[];
  notes: DebuggingNote[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  completedQuizzes: Record<string, CompletedQuizRecord>;
  savedLibraryErrors?: ErrorKnowledgeItem[];
  learningMemory?: LearningMemoryState;
  settings: AppSettings;
}): void {
  const payload: BugBookExportPayload = {
    app: 'BugBook',
    version: '2.1.0',
    exportedAt: new Date().toISOString(),
    entries: data.entries,
    notes: data.notes,
    practiceHistory: data.practiceHistory,
    arenaHistory: data.arenaHistory,
    completedQuizzes: data.completedQuizzes,
    ...(data.savedLibraryErrors && data.savedLibraryErrors.length > 0
      ? { savedLibraryErrors: data.savedLibraryErrors }
      : {}),
    ...(data.learningMemory ? { learningMemory: data.learningMemory } : {}),
    settings: data.settings,
  };

  const jsonString = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `bugbook-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Backward-compatible helper alias */
export function exportJournalToJson(entries: JournalEntry[]): void {
  exportAllBugBookDataToJson({
    entries,
    notes: [],
    practiceHistory: [],
    arenaHistory: [],
    completedQuizzes: {},
    settings: {
      theme: 'dark',
      defaultLanguage: 'Python',
      userName: 'Programmer',
      selectedLanguages: ['Python'],
    },
  });
}

export interface FullBackupValidationResult {
  valid: boolean;
  entries: JournalEntry[];
  notes: DebuggingNote[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  completedQuizzes?: Record<string, CompletedQuizRecord>;
  savedLibraryErrors?: ErrorKnowledgeItem[];
  learningMemory?: LearningMemoryState;
  settings?: AppSettings;
  errorMessage?: string;
}

const VALID_STATUSES: JournalStatus[] = ['Solved', 'Unsolved'];

export function validateImportedBugBookJson(
  rawText: string
): FullBackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      valid: false,
      entries: [],
      notes: [],
      practiceHistory: [],
      arenaHistory: [],
      errorMessage: 'The selected file does not contain valid JSON syntax.',
    };
  }

  let candidateEntries: unknown[] | null = null;
  let objPayload: Record<string, unknown> | null = null;

  if (Array.isArray(parsed)) {
    candidateEntries = parsed;
  } else if (parsed && typeof parsed === 'object') {
    objPayload = parsed as Record<string, unknown>;
    if (Array.isArray(objPayload.entries)) {
      candidateEntries = objPayload.entries;
    } else if (
      objPayload.app === 'BugBook' &&
      (Array.isArray(objPayload.notes) ||
        Array.isArray(objPayload.practiceHistory) ||
        Array.isArray(objPayload.arenaHistory) ||
        (objPayload.learningMemory && typeof objPayload.learningMemory === 'object'))
    ) {
      candidateEntries = [];
    }
  }

  if (!candidateEntries) {
    return {
      valid: false,
      entries: [],
      notes: [],
      practiceHistory: [],
      arenaHistory: [],
      errorMessage:
        'Invalid backup format. Expected a BugBook JSON backup file or an array of journal records.',
    };
  }

  const normalizedEntries: JournalEntry[] = [];
  const seenEntryIds = new Set<string>();

  for (let i = 0; i < candidateEntries.length; i++) {
    const raw = candidateEntries[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return {
        valid: false,
        entries: [],
        notes: [],
        practiceHistory: [],
        arenaHistory: [],
        errorMessage: `Journal record #${i + 1} is not a valid object.`,
      };
    }

    const item = raw as Record<string, unknown>;
    const language = item.language;
    if (!isSupportedLanguage(language)) {
      return {
        valid: false,
        entries: [],
        notes: [],
        practiceHistory: [],
        arenaHistory: [],
        errorMessage: `Journal record #${i + 1} has an unsupported language ("${String(item.language)}"). Supported languages: ${SUPPORTED_LANGUAGE_NAMES.join(', ')}.`,
      };
    }

    if (typeof item.title !== 'string' || !item.title.trim()) {
      return {
        valid: false,
        entries: [],
        notes: [],
        practiceHistory: [],
        arenaHistory: [],
        errorMessage: `Journal record #${i + 1} is missing a valid error title.`,
      };
    }

    const status: JournalStatus = VALID_STATUSES.includes(
      item.status as JournalStatus
    )
      ? (item.status as JournalStatus)
      : 'Unsolved';

    const createdAt =
      typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
        ? item.createdAt
        : new Date().toISOString();

    const updatedAt =
      typeof item.updatedAt === 'string' && !Number.isNaN(Date.parse(item.updatedAt))
        ? item.updatedAt
        : createdAt;

    const rawId =
      typeof item.id === 'string' && item.id.trim() ? item.id.trim() : '';
    const uniqueId = rawId && !seenEntryIds.has(rawId) ? rawId : createEntryId();
    seenEntryIds.add(uniqueId);

    const tags = normalizeTagsList(item.tags);

    normalizedEntries.push({
      id: uniqueId,
      language,
      title: item.title.trim(),
      category:
        typeof item.category === 'string' && item.category.trim()
          ? item.category.trim()
          : 'Runtime Errors',
      errorMessage: typeof item.errorMessage === 'string' ? item.errorMessage : '',
      codeSnippet: typeof item.codeSnippet === 'string' ? item.codeSnippet : '',
      explanation: typeof item.explanation === 'string' ? item.explanation : '',
      solution: typeof item.solution === 'string' ? item.solution : '',
      personalNote: typeof item.personalNote === 'string' ? item.personalNote : '',
      ...(tags ? { tags } : {}),
      status,
      createdAt,
      updatedAt,
    });
  }

  // Validate optional Debugging Notes
  const normalizedNotes: DebuggingNote[] = [];
  const seenNoteIds = new Set<string>();
  if (objPayload && objPayload.notes !== undefined) {
    if (!Array.isArray(objPayload.notes)) {
      return {
        valid: false,
        entries: [],
        notes: [],
        practiceHistory: [],
        arenaHistory: [],
        errorMessage: 'Backup "notes" field is not a valid array.',
      };
    }
    for (let i = 0; i < objPayload.notes.length; i++) {
      const rawNote = objPayload.notes[i];
      if (!rawNote || typeof rawNote !== 'object' || Array.isArray(rawNote)) {
        return {
          valid: false,
          entries: [],
          notes: [],
          practiceHistory: [],
          arenaHistory: [],
          errorMessage: `Note #${i + 1} is not a valid object.`,
        };
      }
      const n = rawNote as Record<string, unknown>;
      const lang = n.language;
      if (!isSupportedLanguage(lang)) {
        return {
          valid: false,
          entries: [],
          notes: [],
          practiceHistory: [],
          arenaHistory: [],
          errorMessage: `Note #${i + 1} has an invalid language.`,
        };
      }
      if (typeof n.title !== 'string' || !n.title.trim()) {
        return {
          valid: false,
          entries: [],
          notes: [],
          practiceHistory: [],
          arenaHistory: [],
          errorMessage: `Note #${i + 1} is missing a title.`,
        };
      }
      const createdAt =
        typeof n.createdAt === 'string' && !Number.isNaN(Date.parse(n.createdAt))
          ? n.createdAt
          : new Date().toISOString();
      const updatedAt =
        typeof n.updatedAt === 'string' && !Number.isNaN(Date.parse(n.updatedAt))
          ? n.updatedAt
          : createdAt;

      const rawNoteId =
        typeof n.id === 'string' && n.id.trim() ? n.id.trim() : '';
      const uniqueNoteId =
        rawNoteId && !seenNoteIds.has(rawNoteId) ? rawNoteId : createNoteId();
      seenNoteIds.add(uniqueNoteId);

      normalizedNotes.push({
        id: uniqueNoteId,
        title: n.title.trim(),
        language: lang,
        tips: typeof n.tips === 'string' ? n.tips : '',
        codeSnippet: typeof n.codeSnippet === 'string' ? n.codeSnippet : '',
        linkedJournalEntryId:
          typeof n.linkedJournalEntryId === 'string' &&
          n.linkedJournalEntryId.trim()
            ? n.linkedJournalEntryId.trim()
            : undefined,
        createdAt,
        updatedAt,
      });
    }
  }

  // Validate optional Practice & Arena history (deduplicating IDs safely)
  const seenPracticeIds = new Set<string>();
  const practiceHistory: PracticeAttemptRecord[] = Array.isArray(
    objPayload?.practiceHistory
  )
    ? objPayload.practiceHistory.filter((item): item is PracticeAttemptRecord => {
        if (!isValidPracticeAttempt(item)) return false;
        if (seenPracticeIds.has(item.id)) return false;
        seenPracticeIds.add(item.id);
        return true;
      })
    : [];

  const seenArenaIds = new Set<string>();
  const arenaHistory: ArenaAttemptRecord[] = Array.isArray(
    objPayload?.arenaHistory
  )
    ? objPayload.arenaHistory.filter((item): item is ArenaAttemptRecord => {
        if (!isValidArenaAttempt(item)) return false;
        if (seenArenaIds.has(item.id)) return false;
        seenArenaIds.add(item.id);
        return true;
      })
    : [];

  let completedQuizzes: Record<string, CompletedQuizRecord> | undefined;
  if (
    objPayload?.completedQuizzes &&
    typeof objPayload.completedQuizzes === 'object' &&
    !Array.isArray(objPayload.completedQuizzes)
  ) {
    const validated: Record<string, CompletedQuizRecord> = {};
    for (const [key, val] of Object.entries(
      objPayload.completedQuizzes as Record<string, unknown>
    )) {
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const record = val as {
          score?: unknown;
          total?: unknown;
          completedAt?: unknown;
        };
        if (
          typeof record.score === 'number' &&
          typeof record.total === 'number' &&
          Number.isFinite(record.score) &&
          Number.isFinite(record.total) &&
          record.total > 0 &&
          record.score >= 0 &&
          record.score <= record.total
        ) {
          validated[key] = {
            score: record.score,
            total: record.total,
            ...(typeof record.completedAt === 'string' &&
            !Number.isNaN(Date.parse(record.completedAt))
              ? { completedAt: record.completedAt }
              : {}),
          };
        }
      }
    }
    completedQuizzes = validated;
  }

  let settings: AppSettings | undefined;
  if (
    objPayload?.settings &&
    typeof objPayload.settings === 'object' &&
    !Array.isArray(objPayload.settings)
  ) {
    const rawSettings = objPayload.settings as Record<string, unknown>;
    const defaultLanguage: ProgrammingLanguage = isSupportedLanguage(
      rawSettings.defaultLanguage
    )
      ? rawSettings.defaultLanguage
      : 'Python';
    const theme: ThemePreference =
      rawSettings.theme === 'light' ||
      rawSettings.theme === 'dark' ||
      rawSettings.theme === 'system'
        ? rawSettings.theme
        : 'dark';
    const userName =
      typeof rawSettings.userName === 'string' && rawSettings.userName.trim()
        ? rawSettings.userName.trim().slice(0, 40)
        : 'Programmer';
    const selectedLanguages = Array.isArray(rawSettings.selectedLanguages)
      ? Array.from(
          new Set(
            rawSettings.selectedLanguages.filter((l): l is ProgrammingLanguage =>
              isSupportedLanguage(l)
            )
          )
        )
      : [defaultLanguage];
    const showIntroOnStartup =
      typeof rawSettings.showIntroOnStartup === 'boolean'
        ? rawSettings.showIntroOnStartup
        : true;
    const reducedMotion: ReducedMotionPreference =
      rawSettings.reducedMotion === 'reduce' ||
      rawSettings.reducedMotion === 'standard' ||
      rawSettings.reducedMotion === 'auto'
        ? rawSettings.reducedMotion
        : 'auto';
    const revisionCadence: RevisionCadence =
      rawSettings.revisionCadence === 'intensive' ||
      rawSettings.revisionCadence === 'relaxed' ||
      rawSettings.revisionCadence === 'balanced'
        ? rawSettings.revisionCadence
        : 'balanced';

    settings = {
      theme,
      defaultLanguage,
      userName,
      selectedLanguages:
        selectedLanguages.length > 0 ? selectedLanguages : [defaultLanguage],
      showIntroOnStartup,
      reducedMotion,
      revisionCadence,
    };
  }

  const seenLibraryIds = new Set<string>();
  const savedLibraryErrors: ErrorKnowledgeItem[] = Array.isArray(
    objPayload?.savedLibraryErrors
  )
    ? objPayload.savedLibraryErrors
        .filter((item): item is ErrorKnowledgeItem => {
          if (!isValidSavedLibraryItem(item)) return false;
          if (seenLibraryIds.has(item.id)) return false;
          seenLibraryIds.add(item.id);
          return true;
        })
        .map((item) => ({ ...item, isCustomSaved: true }))
    : [];

  const learningMemory =
    objPayload?.learningMemory && typeof objPayload.learningMemory === 'object'
      ? normalizeLearningMemory(objPayload.learningMemory)
      : undefined;

  return {
    valid: true,
    entries: normalizedEntries,
    notes: normalizedNotes,
    practiceHistory,
    arenaHistory,
    completedQuizzes,
    ...(savedLibraryErrors.length > 0 ? { savedLibraryErrors } : {}),
    ...(learningMemory ? { learningMemory } : {}),
    settings,
  };
}

/** Backward-compatible alias */
export const validateImportedJournalJson = validateImportedBugBookJson;
