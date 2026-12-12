import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import { PracticePage } from '../pages/PracticePage';
import { JournalEntry } from '../types/bugbook';
import {
  evaluatePracticeAnswer,
  generatePracticeQuestions,
  getAdaptivePracticeLevel,
} from '../utils/practiceEngine';
import { computePracticeStats, upsertPracticeAttempt } from '../utils/practiceStorage';

describe('Suite D — Practice Studio Engine, Question Bank Integrity, and UI', () => {

  it('adapts the target practice level using the learner’s latest ten attempts', () => {
    const base = {
      id: 'attempt', sessionId: 'session', questionId: 'q1', language: 'Java' as const,
      topic: 'Arrays', mode: 'topic' as const, attemptedAt: '2026-12-01T00:00:00.000Z',
    };
    expect(getAdaptivePracticeLevel([], 'Java', 'Arrays').level).toBe('Beginner');
    const struggling = Array.from({ length: 6 }, (_, index) => ({ ...base, id: `s${index}`, isCorrect: false }));
    expect(getAdaptivePracticeLevel(struggling, 'Java', 'Arrays').level).toBe('Beginner');
    const steady = Array.from({ length: 6 }, (_, index) => ({ ...base, id: `m${index}`, isCorrect: index < 4 }));
    expect(getAdaptivePracticeLevel(steady, 'Java', 'Arrays').level).toBe('Intermediate');
    const strong = Array.from({ length: 6 }, (_, index) => ({ ...base, id: `a${index}`, isCorrect: index < 5 }));
    expect(getAdaptivePracticeLevel(strong, 'Java', 'Arrays').level).toBe('Advanced');
  });
  it('validates integrity of all 127 curated practice questions', () => {
    expect(PRACTICE_QUESTIONS.length).toBeGreaterThanOrEqual(127);
    const seenIds = new Set<string>();

    for (const q of PRACTICE_QUESTIONS) {
      expect(seenIds.has(q.id)).toBe(false);
      seenIds.add(q.id);
      expect(q.question.trim().length).toBeGreaterThan(5);
      expect(q.explanation.trim().length).toBeGreaterThan(5);
      expect(q.whyIncorrectIsWrong.trim().length).toBeGreaterThan(5);
      expect(q.correctAnswerDisplay.trim().length).toBeGreaterThan(0);

      if (q.options) {
        expect(q.options.length).toBeGreaterThanOrEqual(2);
        expect(q.correctOptionIndex).toBeDefined();
        expect(q.correctOptionIndex!).toBeGreaterThanOrEqual(0);
        expect(q.correctOptionIndex!).toBeLessThan(q.options.length);
      } else {
        expect(q.acceptedAnswers?.length).toBeGreaterThan(0);
      }
    }
  });

  it('generates targeted questions across recommended, topic, mixed, and revision modes', () => {
    const emptyRec = generatePracticeQuestions({ mode: 'recommended', entries: [] });
    expect(emptyRec.insufficientData).toBe(true);
    expect(emptyRec.questions).toEqual([]);

    const entries: JournalEntry[] = [
      {
        id: 'j1',
        language: 'Python',
        title: 'IndexError: list index out of range',
        category: 'Runtime Errors',
        errorMessage: 'IndexError: list index out of range',
        codeSnippet: 'items = [1]\nprint(items[3])',
        explanation: 'Out of bounds',
        solution: 'Use range(len(items))',
        personalNote: '',
        status: 'Unsolved',
        createdAt: '2026-03-01T00:00:00.000Z',
        updatedAt: '2026-03-01T00:00:00.000Z',
      },
    ];

    const rec = generatePracticeQuestions({ mode: 'recommended', entries });
    expect(rec.insufficientData).toBe(false);
    expect(rec.questions.length).toBeGreaterThan(0);
    expect(rec.questions.every((q) => q.language === 'Python' && q.topic === 'Lists')).toBe(true);

    const revUnsolved = generatePracticeQuestions({ mode: 'revision', entries });
    expect(revUnsolved.insufficientData).toBe(true);

    const revSolved = generatePracticeQuestions({
      mode: 'revision',
      entries: [{ ...entries[0], status: 'Solved' }],
    });
    expect(revSolved.insufficientData).toBe(false);
    expect(revSolved.questions.length).toBeGreaterThan(0);

    const topicRes = generatePracticeQuestions({
      mode: 'topic',
      entries: [],
      selectedLanguage: 'Java',
      selectedTopic: 'Arrays',
    });
    expect(topicRes.questions.length).toBe(5);
    expect(topicRes.questions.every((q) => q.language === 'Java' && q.topic === 'Arrays')).toBe(true);

    const mixedRes = generatePracticeQuestions({ mode: 'mixed', entries: [] });
    expect(mixedRes.questions.length).toBe(15);
  });

  it('grades answers accurately and tracks deduplicated practice accuracy', () => {
    const mcQ = PRACTICE_QUESTIONS.find((q) => q.options && q.correctOptionIndex !== undefined)!;
    expect(
      evaluatePracticeAnswer(mcQ, { selectedOptionIndex: mcQ.correctOptionIndex }).isCorrect
    ).toBe(true);
    const wrongIdx = mcQ.correctOptionIndex === 0 ? 1 : 0;
    expect(evaluatePracticeAnswer(mcQ, { selectedOptionIndex: wrongIdx }).isCorrect).toBe(false);

    const textQ = PRACTICE_QUESTIONS.find((q) => q.acceptedAnswers && q.acceptedAnswers.length > 0)!;
    expect(evaluatePracticeAnswer(textQ, { textAnswer: textQ.acceptedAnswers![0] }).isCorrect).toBe(
      true
    );

    let history = upsertPracticeAttempt([], {
      id: 'a1',
      sessionId: 's1',
      questionId: mcQ.id,
      language: mcQ.language,
      topic: mcQ.topic,
      mode: 'topic',
      isCorrect: false,
      attemptedAt: '2026-03-01T00:00:00.000Z',
    });
    history = upsertPracticeAttempt(history, {
      id: 'a2',
      sessionId: 's1',
      questionId: mcQ.id,
      language: mcQ.language,
      topic: mcQ.topic,
      mode: 'topic',
      isCorrect: true,
      attemptedAt: '2026-03-01T00:01:00.000Z',
    });
    expect(history).toHaveLength(1);
    const stats = computePracticeStats(history);
    expect(stats.accuracyPercent).toBe(100);
  });

  it('does not expose correct answer before submission in PracticePage UI and shows explanation after submit', async () => {
    const user = userEvent.setup();
    const onRecordAttempt = vi.fn();

    render(
      <PracticePage
        entries={[]}
        practiceHistory={[]}
        practiceStats={{
          totalAttempted: 0,
          correctCount: 0,
          incorrectCount: 0,
          accuracyPercent: 0,
          topicStats: [],
        }}
        initialMode="topic"
        initialLanguage="Java"
        initialTopic="Arrays"
        onRecordAttempt={onRecordAttempt}
        onNavigate={vi.fn()}
        onToast={vi.fn()}
      />
    );

    const firstJavaArraysQuestion = PRACTICE_QUESTIONS.find(
      (q) => q.language === 'Java' && q.topic === 'Arrays'
    )!;

    expect(screen.queryByText(firstJavaArraysQuestion.explanation)).not.toBeInTheDocument();
    expect(screen.queryByText(/Why the Incorrect Answer Is Wrong/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Correct Answer:/i)).not.toBeInTheDocument();

    const correctOptionLabel =
      firstJavaArraysQuestion.options![firstJavaArraysQuestion.correctOptionIndex!];
    const radioGroup = screen.getByRole('radiogroup', { name: /Answer options/i });
    await user.click(within(radioGroup).getByText(correctOptionLabel));
    await user.click(screen.getByRole('button', { name: /Submit Answer/i }));

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
    expect(screen.getByText(firstJavaArraysQuestion.explanation)).toBeInTheDocument();
    expect(onRecordAttempt).toHaveBeenCalledTimes(1);
    expect(onRecordAttempt.mock.calls[0][0].isCorrect).toBe(true);
  });
});
