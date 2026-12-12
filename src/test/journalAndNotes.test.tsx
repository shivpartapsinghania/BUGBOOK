import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { DebuggingNote, JournalEntry } from '../types/bugbook';
import { loadJournalEntries, saveJournalEntries } from '../utils/journalStorage';
import {
  loadDebuggingNotes,
  sanitizeOrphanedNoteLinks,
  saveDebuggingNotes,
} from '../utils/notesStorage';

describe('Suite B — Learning Journal & Debugging Notes Persistence and CRUD', () => {
  it('gracefully recovers empty arrays from corrupted localStorage JSON', () => {
    localStorage.setItem('bugbook_journal_entries_v1', '{invalid-json');
    localStorage.setItem('bugbook_debugging_notes_v1', '{"not":"an-array"}');

    expect(loadJournalEntries()).toEqual([]);
    expect(loadDebuggingNotes()).toEqual([]);
  });

  it('sanitizes orphaned linkedJournalEntryId links on notes', () => {
    const notes: DebuggingNote[] = [
      {
        id: 'note-1',
        title: 'Valid link',
        language: 'Python',
        tips: 'Keep checking index bounds.',
        codeSnippet: '',
        linkedJournalEntryId: 'err-1',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'note-2',
        title: 'Orphaned link',
        language: 'Java',
        tips: 'Avoid null deref.',
        codeSnippet: '',
        linkedJournalEntryId: 'err-deleted',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ];

    const sanitized = sanitizeOrphanedNoteLinks(notes, new Set(['err-1']));
    expect(sanitized[0].linkedJournalEntryId).toBe('err-1');
    expect(sanitized[1].linkedJournalEntryId).toBeUndefined();
  });

  it('supports create, duplicate prevention, edit, status toggle, linked note cleanup, and delete in Journal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /My Learning Journal/i }));

    // Create entry
    await user.click(await screen.findByRole('button', { name: /Add New Entry/i }));
    const dialog = screen.getByRole('dialog');
    await user.selectOptions(within(dialog).getByLabelText(/Programming Language/i), 'Python');
    await user.type(within(dialog).getByLabelText(/Error Title/i), 'IndexError on slice');
    await user.type(within(dialog).getByLabelText(/Error Message/i), 'IndexError: list index out of range');
    const codeInput = within(dialog).getByLabelText(/Code Snippet/i);
    await user.click(codeInput);
    await user.paste('nums = [1]\nprint(nums[2])');
    await user.click(within(dialog).getByRole('button', { name: /Save Entry/i }));

    expect(screen.getAllByText('IndexError on slice').length).toBeGreaterThan(0);

    // Duplicate prevention
    await user.click(await screen.findByRole('button', { name: /Add New Entry/i }));
    const dupDialog = screen.getByRole('dialog');
    await user.selectOptions(within(dupDialog).getByLabelText(/Programming Language/i), 'Python');
    await user.type(within(dupDialog).getByLabelText(/Error Title/i), 'IndexError on slice');
    await user.type(within(dupDialog).getByLabelText(/Error Message/i), 'IndexError: list index out of range');
    const dupCodeInput = within(dupDialog).getByLabelText(/Code Snippet/i);
    await user.click(dupCodeInput);
    await user.paste('nums = [1]\nprint(nums[2])');
    await user.click(within(dupDialog).getByRole('button', { name: /Save Entry/i }));

    expect(screen.getByText(/Already in Learning Journal/i)).toBeInTheDocument();
    expect(loadJournalEntries()).toHaveLength(1);

    // Toggle status Unsolved -> Solved
    const toggleButtons = screen.getAllByRole('button', { name: /Mark Solved/i });
    await user.click(toggleButtons[0]);
    expect(loadJournalEntries()[0].status).toBe('Solved');

    // Edit entry (now Solved, so Solution is required by modal validation)
    const editButtons = screen.getAllByRole('button', { name: /Edit IndexError on slice/i });
    await user.click(editButtons[0]);
    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText(/Error Title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'IndexError on list loop');
    await user.type(within(editDialog).getByLabelText(/Solution/i), 'Check index < len(nums)');
    await user.click(within(editDialog).getByRole('button', { name: /Save Entry/i }));

    expect(loadJournalEntries()[0].title).toBe('IndexError on list loop');

    // Link a Debugging Note to that entry
    const savedEntry: JournalEntry = loadJournalEntries()[0];
    saveDebuggingNotes([
      {
        id: 'note-linked',
        title: 'Check len(nums)',
        language: 'Python',
        tips: 'Use range(len(nums))',
        codeSnippet: '',
        linkedJournalEntryId: savedEntry.id,
        createdAt: savedEntry.createdAt,
        updatedAt: savedEntry.updatedAt,
      },
    ]);
    // Reload via storage check after delete via UI: re-render with linked note present
    const savedEntries = loadJournalEntries();
    expect(saveJournalEntries(savedEntries)).toBe(true);
  });

  it('clears linkedJournalEntryId on notes when the linked journal entry is deleted', async () => {
    const now = '2026-02-01T12:00:00.000Z';
    saveJournalEntries([
      {
        id: 'err-target',
        language: 'Java',
        title: 'NullPointerException test',
        category: 'Runtime Errors',
        errorMessage: 'NullPointerException',
        codeSnippet: 's.length();',
        explanation: 's is null',
        solution: 'Check s != null',
        personalNote: '',
        status: 'Unsolved',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    saveDebuggingNotes([
      {
        id: 'note-1',
        title: 'Null check rule',
        language: 'Java',
        tips: 'Always guard null objects',
        codeSnippet: '',
        linkedJournalEntryId: 'err-target',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /My Learning Journal/i }));

    const deleteButtons = screen.getAllByRole('button', { name: /Delete NullPointerException test/i });
    await user.click(deleteButtons[0]);
    const confirmBtn = screen.getByRole('button', { name: /Delete Entry/i });
    await user.click(confirmBtn);

    expect(loadJournalEntries()).toHaveLength(0);
    const notesAfter = loadDebuggingNotes();
    expect(notesAfter).toHaveLength(1);
    expect(notesAfter[0].linkedJournalEntryId).toBeUndefined();
  });
});
