import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { BugBookLogo } from '../components/BugBookLogo';
import { INTRO_SEEN_SESSION_KEY } from '../utils/introSession';
import {
  loadJournalEntries,
  saveJournalEntries,
} from '../utils/journalStorage';
import { JournalEntry } from '../types/bugbook';

const ORIGINAL_MATCH_MEDIA = window.matchMedia;

function mockReducedMotion(enabled: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? enabled : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Suite H — Brand Identity & Cinematic Intro Sequence', () => {
  afterEach(() => {
    vi.useRealTimers();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: ORIGINAL_MATCH_MEDIA,
    });
  });

  it('renders all BugBookLogo variants cleanly', () => {
    const { rerender, container } = render(<BugBookLogo variant="icon" />);
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 64 64');

    rerender(<BugBookLogo variant="compact" />);
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 36 36');

    rerender(<BugBookLogo variant="horizontal" showTagline />);
    expect(screen.getByText('BUGBOOK')).toBeInTheDocument();
    expect(screen.getByText('Understand. Remember. Improve.')).toBeInTheDocument();

    rerender(<BugBookLogo variant="monochrome" />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('plays the 4-scene 7s intro on first session visit and persists session flag', () => {
    sessionStorage.removeItem(INTRO_SEEN_SESSION_KEY);
    vi.useFakeTimers();
    mockReducedMotion(false);

    render(<App />);

    const overlay = screen.getByTestId('bugbook-intro-overlay');
    expect(overlay).toHaveAttribute('data-scene', '1');
    expect(screen.getByText('Every developer makes mistakes.')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('bugbook-intro-overlay')).toHaveAttribute('data-scene', '2');
    expect(screen.getByText('But every mistake can make you better.')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('bugbook-intro-overlay')).toHaveAttribute('data-scene', '3');
    expect(screen.getAllByText('Understand. Remember. Improve.').length).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('bugbook-intro-overlay')).toHaveAttribute('data-scene', '4');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SEEN_SESSION_KEY)).toBe('1');
  });

  it('skips intro immediately when Skip Intro is clicked and stays hidden on re-mount', async () => {
    sessionStorage.removeItem(INTRO_SEEN_SESSION_KEY);
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(screen.getByTestId('bugbook-intro-overlay')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Skip Intro/i }));

    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SEEN_SESSION_KEY)).toBe('1');

    unmount();
    render(<App />);
    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();
  });

  it('supports prefers-reduced-motion with static brand screen and Enter Workspace button', async () => {
    sessionStorage.removeItem(INTRO_SEEN_SESSION_KEY);
    mockReducedMotion(true);
    const user = userEvent.setup();

    render(<App />);

    const overlay = screen.getByTestId('bugbook-intro-overlay');
    expect(overlay).toHaveAttribute('data-reduced-motion', 'true');
    expect(overlay).toHaveAttribute('data-scene', '3');
    expect(screen.getByText('Reduced motion enabled')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Enter Workspace/i }));
    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SEEN_SESSION_KEY)).toBe('1');
  });

  it('allows replaying the intro from Settings while preserving existing LocalStorage journal data', async () => {
    const seededEntry: JournalEntry = {
      id: 'entry-brand-check',
      language: 'Python',
      title: 'ZeroDivisionError',
      category: 'Runtime Errors',
      errorMessage: 'ZeroDivisionError: division by zero',
      codeSnippet: 'total = 10 / count',
      explanation: 'Divided by zero.',
      solution: 'Check count != 0 first.',
      personalNote: 'Guard denominator',
      status: 'Unsolved',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveJournalEntries([seededEntry]);
    sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');

    const user = userEvent.setup();
    render(<App />);

    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: /Replay Intro/i }));

    expect(screen.getByTestId('bugbook-intro-overlay')).toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SEEN_SESSION_KEY)).toBeNull();

    // Pressing Escape dismisses intro cleanly
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('bugbook-intro-overlay')).not.toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SEEN_SESSION_KEY)).toBe('1');

    // LocalStorage journal data remains intact
    const storedRaw = localStorage.getItem('bugbook_journal_entries_v1');
    expect(storedRaw).toContain('entry-brand-check');
    expect(storedRaw).toContain('ZeroDivisionError');
    expect(loadJournalEntries()).toHaveLength(1);
  });
});
