import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { validateImportedBugBookJson } from '../utils/exportImport';
import { loadJournalEntries, saveJournalEntries } from '../utils/journalStorage';
import { loadDebuggingNotes, saveDebuggingNotes } from '../utils/notesStorage';

describe('Suite F — Data Export, Validation, Merge/Replace Import, and Clear All', () => {
  it('validates v2.0.0 backups, legacy v1 arrays, deduplicates duplicate IDs, and rejects malformed JSON', () => {
    const invalidJson = validateImportedBugBookJson('{broken');
    expect(invalidJson.valid).toBe(false);
    expect(invalidJson.errorMessage).toMatch(/valid JSON/i);

    const badLang = validateImportedBugBookJson(
      JSON.stringify([
        {
          id: 'x1',
          language: 'Ruby',
          title: 'NoMethodError',
        },
      ])
    );
    expect(badLang.valid).toBe(false);
    expect(badLang.errorMessage).toMatch(/unsupported language/i);

    const dupIds = validateImportedBugBookJson(
      JSON.stringify({
        app: 'BugBook',
        version: '2.0.0',
        exportedAt: '2026-03-01T00:00:00.000Z',
        entries: [
          { id: 'same-id', language: 'Python', title: 'NameError' },
          { id: 'same-id', language: 'Java', title: 'NullPointerException' },
        ],
      })
    );
    expect(dupIds.valid).toBe(true);
    expect(dupIds.entries).toHaveLength(2);
    expect(dupIds.entries[0].id).not.toBe(dupIds.entries[1].id);
  });

  it('supports Merge vs Replace backup import in SettingsPage without duplicating records or leaving orphan links', async () => {
    const now = '2026-03-01T00:00:00.000Z';
    saveJournalEntries([
      {
        id: 'existing-1',
        language: 'Python',
        title: 'Existing NameError',
        category: 'Runtime Errors',
        errorMessage: "NameError: name 'x' is not defined",
        codeSnippet: 'print(x)',
        explanation: 'Undefined x',
        solution: 'Define x first',
        personalNote: '',
        status: 'Unsolved',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    saveDebuggingNotes([]);

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Settings' }));

    const backupPayload = {
      app: 'BugBook',
      version: '2.0.0',
      exportedAt: now,
      entries: [
        {
          id: 'backup-dup',
          language: 'Python',
          title: 'Existing NameError',
          category: 'Runtime Errors',
          errorMessage: "NameError: name 'x' is not defined",
          codeSnippet: 'print(x)',
          explanation: 'Undefined x',
          solution: 'Define x first',
          personalNote: '',
          status: 'Unsolved',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'backup-new',
          language: 'JavaScript',
          title: 'Assignment to constant variable',
          category: 'Type Errors',
          errorMessage: 'TypeError: Assignment to constant variable.',
          codeSnippet: 'const a = 1; a = 2;',
          explanation: 'const cannot be reassigned',
          solution: 'Use let',
          personalNote: '',
          status: 'Solved',
          createdAt: now,
          updatedAt: now,
        },
      ],
      notes: [
        {
          id: 'n1',
          title: 'Remapped note',
          language: 'Python',
          tips: 'Check variable scope',
          codeSnippet: '',
          linkedJournalEntryId: 'backup-dup',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'n2',
          title: 'Orphan note in backup',
          language: 'Java',
          tips: 'Missing target',
          codeSnippet: '',
          linkedJournalEntryId: 'non-existent-entry-id',
          createdAt: now,
          updatedAt: now,
        },
      ],
      practiceHistory: [],
      arenaHistory: [],
    };

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File([JSON.stringify(backupPayload)], 'backup.json', {
      type: 'application/json',
    });
    await user.upload(fileInput, file);

    // Confirm Merge mode
    await user.click(screen.getByRole('button', { name: /Merge Backup/i }));

    const mergedEntries = loadJournalEntries();
    expect(mergedEntries).toHaveLength(2); // Duplicate skipped!
    const mergedNotes = loadDebuggingNotes();
    expect(mergedNotes).toHaveLength(2);
    expect(mergedNotes.find((n) => n.id === 'n1')?.linkedJournalEntryId).toBe('existing-1');
    expect(mergedNotes.find((n) => n.id === 'n2')?.linkedJournalEntryId).toBeUndefined();

    // Now test Replace mode with same file (upload again)
    const replacePayload = {
      ...backupPayload,
      entries: [backupPayload.entries[1]],
      notes: [backupPayload.notes[1]],
    };
    const replaceFile = new File([JSON.stringify(replacePayload)], 'replace.json', {
      type: 'application/json',
    });
    await user.upload(fileInput, replaceFile);
    await user.click(screen.getByRole('button', { name: /Replace Existing/i }));

    expect(loadJournalEntries()).toHaveLength(1);
    expect(loadJournalEntries()[0].id).toBe('backup-new');
    expect(loadDebuggingNotes()[0].linkedJournalEntryId).toBeUndefined();
  });
});
