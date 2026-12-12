import { isSupportedLanguage } from '../languages/registry';
import {
  AppSettings,
  CompletedQuizRecord,
  JournalEntry,
  ProgrammingLanguage,
  ReducedMotionPreference,
  RevisionCadence,
  ThemePreference,
} from '../types/bugbook';
import { clearArenaHistory } from './arenaStorage';
import { createUniqueId } from './id';
import { clearLearningMemory } from './learningMemoryStorage';
import { clearSavedLibraryErrors } from './libraryStorage';
import { clearDebuggingNotes } from './notesStorage';
import { clearPracticeHistory } from './practiceStorage';

const JOURNAL_STORAGE_KEY = 'bugbook_journal_entries_v1';
const SETTINGS_STORAGE_KEY = 'bugbook_settings_v1';
const COMPLETED_QUIZZES_KEY = 'bugbook_completed_quizzes_v1';
const READ_NOTIFICATIONS_KEY = 'bugbook_read_notifications_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultLanguage: 'Python',
  userName: 'Programmer',
  selectedLanguages: ['Python'],
  showIntroOnStartup: true,
  reducedMotion: 'auto',
  revisionCadence: 'balanced',
};

export function createEntryId(): string {
  return createUniqueId('err');
}

export function normalizeTagsList(tags: unknown): string[] | undefined {
  if (!Array.isArray(tags)) return undefined;
  const cleaned = Array.from(
    new Set(
      tags
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().replace(/^#+/, '').slice(0, 28))
        .filter((t) => t.length > 0)
    )
  ).slice(0, 8);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function loadJournalEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidJournalEntry).map((entry) => {
      const normalizedTags = normalizeTagsList(entry.tags);
      return normalizedTags ? { ...entry, tags: normalizedTags } : entry;
    });
  } catch {
    return [];
  }
}

export function saveJournalEntries(entries: JournalEntry[]): boolean {
  try {
    localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

export function isValidJournalEntry(item: unknown): item is JournalEntry {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const validLang = isSupportedLanguage(obj.language);
  const validStatus = obj.status === 'Solved' || obj.status === 'Unsolved';
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    validLang &&
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    typeof obj.category === 'string' &&
    typeof obj.errorMessage === 'string' &&
    typeof obj.codeSnippet === 'string' &&
    typeof obj.explanation === 'string' &&
    typeof obj.solution === 'string' &&
    typeof obj.personalNote === 'string' &&
    validStatus &&
    typeof obj.createdAt === 'string' &&
    !Number.isNaN(Date.parse(obj.createdAt)) &&
    typeof obj.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(obj.updatedAt))
  );
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const validTheme: ThemePreference =
      parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
        ? parsed.theme
        : 'dark';
    const validLang: ProgrammingLanguage = isSupportedLanguage(parsed.defaultLanguage)
      ? parsed.defaultLanguage
      : 'Python';
    const userName =
      typeof parsed.userName === 'string' && parsed.userName.trim().length > 0
        ? parsed.userName.trim().slice(0, 40)
        : 'Programmer';
    const validSelected = Array.isArray(parsed.selectedLanguages)
      ? parsed.selectedLanguages.filter((l): l is ProgrammingLanguage =>
          isSupportedLanguage(l)
        )
      : [];
    const selectedLanguages =
      validSelected.length > 0 ? Array.from(new Set(validSelected)) : [validLang];
    const showIntroOnStartup =
      typeof parsed.showIntroOnStartup === 'boolean'
        ? parsed.showIntroOnStartup
        : true;
    const reducedMotion: ReducedMotionPreference =
      parsed.reducedMotion === 'reduce' ||
      parsed.reducedMotion === 'standard' ||
      parsed.reducedMotion === 'auto'
        ? parsed.reducedMotion
        : 'auto';
    const revisionCadence: RevisionCadence =
      parsed.revisionCadence === 'intensive' ||
      parsed.revisionCadence === 'relaxed' ||
      parsed.revisionCadence === 'balanced'
        ? parsed.revisionCadence
        : 'balanced';

    return {
      theme: validTheme,
      defaultLanguage: validLang,
      userName,
      selectedLanguages,
      showIntroOnStartup,
      reducedMotion,
      revisionCadence,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): boolean {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function resetSettingsToDefaults(): AppSettings {
  saveSettings(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS };
}

export function loadCompletedQuizzes(): Record<string, CompletedQuizRecord> {
  try {
    const raw = localStorage.getItem(COMPLETED_QUIZZES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const valid: Record<string, CompletedQuizRecord> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const record = v as { score?: unknown; total?: unknown; completedAt?: unknown };
        if (
          typeof record.score === 'number' &&
          typeof record.total === 'number' &&
          Number.isFinite(record.score) &&
          Number.isFinite(record.total) &&
          record.total > 0 &&
          record.score >= 0 &&
          record.score <= record.total
        ) {
          valid[k] = {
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
    return valid;
  } catch {
    return {};
  }
}

export function saveCompletedQuiz(
  lessonId: string,
  score: number,
  total: number,
  completedAt: string = new Date().toISOString()
): void {
  try {
    const current = loadCompletedQuizzes();
    current[lessonId] = { score, total, completedAt };
    localStorage.setItem(COMPLETED_QUIZZES_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function saveCompletedQuizzesMap(
  quizzes: Record<string, CompletedQuizRecord>
): void {
  try {
    localStorage.setItem(COMPLETED_QUIZZES_KEY, JSON.stringify(quizzes));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadReadNotificationIds(): string[] {
  try {
    const raw = localStorage.getItem(READ_NOTIFICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveReadNotificationIds(ids: string[]): void {
  try {
    localStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore safely
  }
}

export function clearAllBugBookData(): void {
  try {
    localStorage.removeItem(JOURNAL_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(COMPLETED_QUIZZES_KEY);
    localStorage.removeItem(READ_NOTIFICATIONS_KEY);
    clearPracticeHistory();
    clearArenaHistory();
    clearDebuggingNotes();
    clearSavedLibraryErrors();
    clearLearningMemory();
  } catch {
    // Ignore safely
  }
}

/** Optional starter samples only added when the user explicitly clicks "Load Sample Entries" */
export function buildSampleEntries(): JournalEntry[] {
  const now = new Date();
  const daysAgo = (d: number) => {
    const copy = new Date(now);
    copy.setDate(copy.getDate() - d);
    return copy.toISOString();
  };

  return [
    {
      id: createEntryId(),
      language: 'Java',
      title: 'NullPointerException on String length',
      category: 'Runtime Errors',
      errorMessage: 'java.lang.NullPointerException: Cannot invoke "String.length()" because "name" is null',
      codeSnippet: 'String name = null;\nSystem.out.println(name.length());',
      explanation: 'Called .length() on a String variable that was still set to null.',
      solution: 'Check if (name != null) before calling String methods, or initialize with "".',
      personalNote: 'Always check null values returned from helper methods before calling .length().',
      status: 'Solved',
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
    },
    {
      id: createEntryId(),
      language: 'Python',
      title: 'TypeError concatenating string and integer',
      category: 'Type Errors',
      errorMessage: 'TypeError: can only concatenate str (not "int") to str',
      codeSnippet: 'score = 92\nprint("Final score: " + score)',
      explanation: 'Python cannot join a str and an int directly using the + operator.',
      solution: 'Use an f-string: print(f"Final score: {score}") or convert with str(score).',
      personalNote: 'Using f-strings is much cleaner and avoids str() bugs.',
      status: 'Solved',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
    {
      id: createEntryId(),
      language: 'JavaScript',
      title: 'Cannot read properties of undefined (reading "title")',
      category: 'Runtime Errors',
      errorMessage: "TypeError: Cannot read properties of undefined (reading 'title')",
      codeSnippet: 'const task = tasks.find(t => t.id === 4);\nconsole.log(task.title);',
      explanation: 'Array.find() returned undefined when no matching item was found.',
      solution: 'Use optional chaining task?.title or guard with if (task).',
      personalNote: 'Need to remember .find() returns undefined instead of throwing an error.',
      status: 'Unsolved',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: createEntryId(),
      language: 'Python',
      title: 'IndexError in loop over list',
      category: 'Runtime Errors',
      errorMessage: 'IndexError: list index out of range',
      codeSnippet: 'items = [10, 20, 30]\nfor i in range(4):\n    print(items[i])',
      explanation: 'Tried to access index 3 in a 3-element list (valid indices are 0, 1, 2).',
      solution: 'Loop directly with `for item in items:` or use `range(len(items))`.',
      personalNote: 'Direct iteration in Python prevents off-by-one index bugs.',
      status: 'Solved',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
  ];
}
