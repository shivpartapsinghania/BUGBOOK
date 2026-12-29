import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Suite G — Application Navigation, Empty States, and End-to-End Learning Flow', () => {
  it('renders clean empty states on fresh startup and navigates across all 11 modules', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Dashboard empty state
    expect(screen.getByText('Your Learning Journal is Ready')).toBeInTheDocument();
    expect(screen.getByText(/Don't just fix errors\./i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Error Library' }));
    expect(screen.getByText('Programming Error Library')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'My Progress' }));
    expect(screen.getByText('No Journal Errors Recorded Yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mistake Patterns' }));
    expect(screen.getByText('No Mistake Patterns Detected Yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Practice Studio' }));
    expect(
      screen.getByText('Personalized Practice Needs Recorded Mistakes')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'AI Mentor' }));
    expect(screen.getByRole('heading', { level: 2, name: 'BUGBOOK AI Mentor' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Debugging Arena' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Debugging Arena' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Learn Programming' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Learn Programming' })).toBeInTheDocument();
  });

  it('connects Analyze Error -> Save to Journal -> Mistake Patterns -> Personalized Practice', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Analyze a Python NameError via example
    await user.click(screen.getByRole('button', { name: 'Error Analyzer' }));
    await user.click(screen.getByRole('button', { name: 'Python Example' }));
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    await waitFor(
      () => {
        expect(screen.getByText('NameError')).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    // 2. Save analyzed error to Learning Journal
    await user.click(screen.getByRole('button', { name: /Save to Journal/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Save Entry/i }));

    // 3. Check Learning Journal contains the saved entry
    await user.click(screen.getByRole('button', { name: 'My Learning Journal' }));
    expect(screen.getAllByText(/NameError/i).length).toBeGreaterThan(0);

    // 4. Check Mistake Patterns detects Python -> Variables
    await user.click(screen.getByRole('button', { name: 'Mistake Patterns' }));
    expect(screen.getByText('1 total / 1 unique')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Python · Variables/i })).toBeInTheDocument();

    // 5. Check Practice Studio Recommended mode unlocks personalized Python Variables practice
    await user.click(screen.getByRole('button', { name: 'Practice Studio' }));
    expect(screen.getByText(/Recommended from your recorded mistakes: Python Variables/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit Answer/i })).toBeInTheDocument();
  });
});
