import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdvancedDebuggingLabPage } from '../pages/AdvancedDebuggingLabPage';

describe('Advanced Debugging Lab', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('displays the privacy disclosure before AI review', () => {
    render(<AdvancedDebuggingLabPage />);

    expect(screen.getByText(/sent to the BUGBOOK server/i)).toBeInTheDocument();
    expect(screen.getByText(/configured backup provider may also receive your code/i)).toBeInTheDocument();
    expect(screen.getByText(/Do not submit passwords, API keys, personal data, or confidential source code/i)).toBeInTheDocument();
    expect(screen.getByText(/not executed or compiled/i)).toBeInTheDocument();
  });

  it('does not send code to AI before the user clicks review', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<AdvancedDebuggingLabPage />);

    expect(screen.getByRole('heading', { name: 'Advanced Debugging Lab' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends code only after the explicit review button is clicked', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        review: 'SUMMARY: Example review',
        provider: 'Groq',
        fallbackUsed: false,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdvancedDebuggingLabPage />);

    await user.clear(screen.getByLabelText('Code to debug'));
    await user.type(screen.getByLabelText('Code to debug'), 'print("hello")');

    expect(fetchMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /Find errors & correct code/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        '/api/ai/debug',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ language: 'Java', code: 'print("hello")' }),
        })
      );
    });

    expect(await screen.findByText(/SUMMARY: Example review/i)).toBeInTheDocument();
  });

  it('shows limited local checks when the AI request fails', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network unavailable'));
    vi.stubGlobal('fetch', fetchMock);

    render(<AdvancedDebuggingLabPage />);

    await user.click(screen.getByRole('button', { name: /Find errors & correct code/i }));

    expect(await screen.findByText(/No corrected code was generated/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/limited local pattern checks/i);
    expect(screen.getByRole('status')).toHaveTextContent(/cannot detect every bug/i);
  });

  it('discloses when the backup AI provider handles the review', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        review: 'SUMMARY: Backup review',
        provider: 'OpenRouter',
        fallbackUsed: true,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdvancedDebuggingLabPage />);

    await user.click(screen.getByRole('button', { name: /Find errors & correct code/i }));

    expect(await screen.findByText(/SUMMARY: Backup review/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/backup provider handled this review/i);
  });
});
