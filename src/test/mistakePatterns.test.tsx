import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MistakePatternsPage } from '../pages/MistakePatternsPage';
import { JournalEntry } from '../types/bugbook';
import { analyzeMistakePatterns, classifyEntryTopic } from '../utils/mistakePatterns';

function makeEntry(overrides: Partial<JournalEntry>): JournalEntry {
  return {
    id: overrides.id ?? 'e-1',
    language: overrides.language ?? 'Java',
    title: overrides.title ?? 'Sample error',
    category: overrides.category ?? 'Runtime Errors',
    errorMessage: overrides.errorMessage ?? '',
    codeSnippet: overrides.codeSnippet ?? '',
    explanation: overrides.explanation ?? '',
    solution: overrides.solution ?? '',
    personalNote: overrides.personalNote ?? '',
    status: overrides.status ?? 'Unsolved',
    createdAt: overrides.createdAt ?? '2026-03-01T10:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-03-01T10:00:00.000Z',
  };
}

describe('Suite C — Mistake Pattern Detector', () => {
  it('classifies Java, Python, and JavaScript topics accurately and keeps sparse records Uncategorized', () => {
    expect(
      classifyEntryTopic(
        makeEntry({
          language: 'Java',
          title: 'ArrayIndexOutOfBoundsException',
          errorMessage: 'Index 3 out of bounds for length 3',
        })
      )
    ).toBe('Arrays');

    expect(
      classifyEntryTopic(
        makeEntry({
          language: 'Python',
          title: 'IndentationError',
          errorMessage: 'IndentationError: unexpected indent',
        })
      )
    ).toBe('Indentation');

    expect(
      classifyEntryTopic(
        makeEntry({
          language: 'JavaScript',
          title: 'Missing await on fetch',
          errorMessage: 'TypeError: res.json is not a function',
          codeSnippet: 'const res = fetch("/api");',
        })
      )
    ).toBe('Async programming');

    expect(
      classifyEntryTopic(
        makeEntry({
          language: 'Python',
          title: 'Weird thing',
          category: 'Other',
          errorMessage: '',
          codeSnippet: '',
          explanation: '',
        })
      )
    ).toBe('Uncategorized');
  });

  it('distinguishes total vs unique patterns, detects repeated mistakes, and calculates real-data trends', () => {
    const entries: JournalEntry[] = [
      makeEntry({
        id: '1',
        language: 'Java',
        title: 'NullPointerException (name)',
        errorMessage: 'NullPointerException: name is null',
        status: 'Solved',
        updatedAt: '2026-03-02T10:00:00.000Z',
      }),
      makeEntry({
        id: '2',
        language: 'Java',
        title: 'NullPointerException (user)',
        errorMessage: 'NullPointerException: user is null',
        status: 'Solved',
        updatedAt: '2026-03-03T10:00:00.000Z',
      }),
      makeEntry({
        id: '3',
        language: 'Python',
        title: 'IndexError in loop',
        errorMessage: 'IndexError: list index out of range',
        status: 'Unsolved',
        updatedAt: '2026-03-01T10:00:00.000Z',
      }),
      makeEntry({
        id: '4',
        language: 'Python',
        title: 'IndexError on pop',
        errorMessage: 'IndexError: list index out of range',
        status: 'Unsolved',
        updatedAt: '2026-03-04T10:00:00.000Z',
      }),
    ];

    const analysis = analyzeMistakePatterns(entries);
    expect(analysis.totalAnalyzed).toBe(4);
    expect(analysis.uniquePatternCount).toBe(3); // NullPointerException (grouped) + 2 distinct Python titles
    expect(analysis.totalSolved).toBe(2);
    expect(analysis.totalUnsolved).toBe(2);
    expect(analysis.repeatedMistakes).toHaveLength(1);
    expect(analysis.repeatedMistakes[0].title).toBe('NullPointerException');

    const javaNullTopic = analysis.topics.find((t) => t.id === 'Java::Null handling');
    const pyListsTopic = analysis.topics.find((t) => t.id === 'Python::Lists');
    expect(javaNullTopic?.trend).toBe('Improving');
    expect(pyListsTopic?.trend).toBe('Needs Focus');
  });

  it('renders empty state and topic drilldown cleanly in MistakePatternsPage', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <MistakePatternsPage
        entries={[]}
        onNavigate={vi.fn()}
        onOpenInJournal={vi.fn()}
        onToggleStatus={vi.fn()}
      />
    );
    expect(screen.getByText('No Mistake Patterns Detected Yet')).toBeInTheDocument();

    const entries: JournalEntry[] = [
      makeEntry({
        id: 'e1',
        language: 'Java',
        title: 'ArrayIndexOutOfBoundsException',
        errorMessage: 'Index 4 out of bounds for length 4',
        status: 'Solved',
      }),
      makeEntry({
        id: 'e2',
        language: 'Java',
        title: 'ArrayIndexOutOfBoundsException',
        errorMessage: 'Index 5 out of bounds for length 5',
        status: 'Solved',
      }),
    ];

    rerender(
      <MistakePatternsPage
        entries={entries}
        onNavigate={vi.fn()}
        onOpenInJournal={vi.fn()}
        onToggleStatus={vi.fn()}
      />
    );

    expect(screen.getByText('2 total / 1 unique')).toBeInTheDocument();
    expect(screen.getAllByText(/2 solved · 0 unsolved/i).length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole('button', { name: /Java · Arrays/i }));
    expect(screen.getByText(/Trend: Improving/i)).toBeInTheDocument();
  });
});
