import { isSupportedLanguage } from '../languages/registry';
import { DebuggingNote } from '../types/bugbook';
import { createUniqueId } from './id';

const NOTES_STORAGE_KEY = 'bugbook_debugging_notes_v1';

export function createNoteId(): string {
  return createUniqueId('note');
}

export function isValidDebuggingNote(item: unknown): item is DebuggingNote {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.title === 'string' &&
    obj.title.trim().length > 0 &&
    isSupportedLanguage(obj.language) &&
    typeof obj.tips === 'string' &&
    typeof obj.codeSnippet === 'string' &&
    (obj.linkedJournalEntryId === undefined ||
      typeof obj.linkedJournalEntryId === 'string') &&
    typeof obj.createdAt === 'string' &&
    !Number.isNaN(Date.parse(obj.createdAt)) &&
    typeof obj.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(obj.updatedAt))
  );
}

export function loadDebuggingNotes(): DebuggingNote[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidDebuggingNote);
  } catch {
    return [];
  }
}

export function saveDebuggingNotes(notes: DebuggingNote[]): boolean {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

export function clearDebuggingNotes(): void {
  try {
    localStorage.removeItem(NOTES_STORAGE_KEY);
  } catch {
    // Ignore safely
  }
}

export function sanitizeOrphanedNoteLinks(
  notes: DebuggingNote[],
  validJournalEntryIds: Set<string>
): DebuggingNote[] {
  return notes.map((note) =>
    note.linkedJournalEntryId && !validJournalEntryIds.has(note.linkedJournalEntryId)
      ? { ...note, linkedJournalEntryId: undefined }
      : note
  );
}
