import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEBUGGING_CHALLENGES } from '../data/debuggingChallenges';
import { DebuggingArenaPage } from '../pages/DebuggingArenaPage';
import { validateChallengeSolution } from '../utils/arenaValidator';
import { computeArenaStats } from '../utils/arenaStorage';

describe('Suite E — Debugging Arena Validator, Challenge Integrity, and UI', () => {
  it('validates all 18 debugging challenges: buggy code fails and all reference/accepted solutions pass', () => {
    expect(DEBUGGING_CHALLENGES.length).toBe(18);

    for (const challenge of DEBUGGING_CHALLENGES) {
      const buggyRes = validateChallengeSolution(challenge, challenge.buggyCode);
      expect(buggyRes.isCorrect).toBe(false);
      expect(buggyRes.statusTitle).toBe('Code Unchanged');

      const refRes = validateChallengeSolution(challenge, challenge.referenceSolution);
      expect(refRes.isCorrect).toBe(true);

      for (const alt of challenge.acceptedSolutions ?? []) {
        const altRes = validateChallengeSolution(challenge, alt);
        expect(altRes.isCorrect).toBe(true);
      }
    }

    // Explicitly verify regex fix for js-string-replace-all with /\s/g and /\s+/g
    const replaceChallenge = DEBUGGING_CHALLENGES.find((c) => c.id === 'js-string-replace-all')!;
    const regexSpaceRes = validateChallengeSolution(
      replaceChallenge,
      `const slug = "a b c";\nconst fixed = slug.replace(/\\s+/g, "-");\nconsole.log(fixed);`
    );
    expect(regexSpaceRes.isCorrect).toBe(true);

    // Explicitly verify java-integer-division with count * 1.0
    const divChallenge = DEBUGGING_CHALLENGES.find((c) => c.id === 'java-integer-division')!;
    const mulRes = validateChallengeSolution(
      divChallenge,
      `int total = 7;\nint count = 2;\ndouble average = total / (count * 1.0);\nSystem.out.println(average);`
    );
    expect(mulRes.isCorrect).toBe(true);
  });

  it('reveals progressive hints (1 -> 2 -> 3) and records completion stats on valid submission', async () => {
    const user = userEvent.setup();
    const onRecordAttempt = vi.fn();

    render(
      <DebuggingArenaPage
        arenaHistory={[]}
        arenaStats={computeArenaStats([])}
        onRecordAttempt={onRecordAttempt}
        onToast={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /Fix Off-by-One Array Loop/i }));

    // Progressive hints
    await user.click(screen.getByRole('button', { name: /Show Hint \(0\/3\)/i }));
    expect(screen.getByText(/Hint 1:/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Show Hint \(1\/3\)/i }));
    expect(screen.getByText(/Hint 2:/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Show Hint \(2\/3\)/i }));
    expect(screen.getByText(/Hint 3:/i)).toBeInTheDocument();

    const firstChallenge = DEBUGGING_CHALLENGES[0];
    const editor = screen.getByLabelText(/Edit debugging challenge solution/i);
    await user.clear(editor);
    await user.click(editor);
    await user.paste(firstChallenge.referenceSolution);

    await user.click(screen.getByRole('button', { name: /Submit Solution/i }));

    expect(screen.getByText('Challenge Solved')).toBeInTheDocument();
    expect(onRecordAttempt).toHaveBeenCalledTimes(1);
    expect(onRecordAttempt.mock.calls[0][0].solved).toBe(true);
    expect(onRecordAttempt.mock.calls[0][0].hintsUsed).toBe(3);
  });
});
