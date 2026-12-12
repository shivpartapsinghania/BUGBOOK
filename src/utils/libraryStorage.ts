import { isSupportedLanguage } from '../languages/registry';
import { ErrorCategory, ErrorKnowledgeItem } from '../types/bugbook';
import { createUniqueId } from './id';

const SAVED_LIBRARY_STORAGE_KEY = 'bugbook_saved_library_errors_v1';

const VALID_CATEGORIES: ErrorCategory[] = [
  'Syntax Errors',
  'Runtime Errors',
  'Logical Errors',
  'Compilation Errors',
  'Type Errors',
];

export function isValidSavedLibraryItem(item: unknown): item is ErrorKnowledgeItem {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.name === 'string' &&
    obj.name.trim().length > 0 &&
    isSupportedLanguage(obj.language) &&
    VALID_CATEGORIES.includes(obj.category as ErrorCategory) &&
    typeof obj.shortExplanation === 'string' &&
    typeof obj.simpleExplanation === 'string' &&
    typeof obj.incorrectCode === 'string' &&
    typeof obj.correctedCode === 'string' &&
    Array.isArray(obj.stepByStepSolution)
  );
}

export function loadSavedLibraryErrors(): ErrorKnowledgeItem[] {
  try {
    const raw = localStorage.getItem(SAVED_LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSavedLibraryItem).map((item) => ({
      ...item,
      isCustomSaved: true,
    }));
  } catch {
    return [];
  }
}

export function saveSavedLibraryErrors(items: ErrorKnowledgeItem[]): boolean {
  try {
    localStorage.setItem(SAVED_LIBRARY_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedLibraryErrors(): void {
  try {
    localStorage.removeItem(SAVED_LIBRARY_STORAGE_KEY);
  } catch {
    // Ignore storage errors safely
  }
}

function buildLibrarySignature(
  item: Pick<ErrorKnowledgeItem, 'language' | 'name' | 'incorrectCode'>
): string {
  return `${item.language}::${item.name.trim().toLowerCase()}::${item.incorrectCode
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()}`;
}

export function saveAnalyzedErrorToLibrary(
  existingSaved: ErrorKnowledgeItem[],
  allLibraryItems: ErrorKnowledgeItem[],
  candidate: Omit<ErrorKnowledgeItem, 'id' | 'isCustomSaved' | 'savedAt'>
): {
  savedItem: ErrorKnowledgeItem;
  nextSavedItems: ErrorKnowledgeItem[];
  isDuplicate: boolean;
} {
  const candidateSig = buildLibrarySignature(candidate);
  const existingMatch =
    existingSaved.find((item) => buildLibrarySignature(item) === candidateSig) ??
    allLibraryItems.find((item) => buildLibrarySignature(item) === candidateSig);

  if (existingMatch) {
    return {
      savedItem: existingMatch,
      nextSavedItems: existingSaved,
      isDuplicate: true,
    };
  }

  const savedItem: ErrorKnowledgeItem = {
    ...candidate,
    id: createUniqueId('lib'),
    isCustomSaved: true,
    savedAt: new Date().toISOString(),
  };

  return {
    savedItem,
    nextSavedItems: [savedItem, ...existingSaved],
    isDuplicate: false,
  };
}
