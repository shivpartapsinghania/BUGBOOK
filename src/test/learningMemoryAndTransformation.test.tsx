import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { ERROR_LIBRARY } from '../data/errorLibrary';
import { LEARNING_PATHS } from '../data/learningPaths';
import { LESSONS } from '../data/lessons';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import { buildBeginnerCodeExplanation } from '../utils/codeExplainer';
import { validateImportedBugBookJson } from '../utils/exportImport';
import { INTRO_SEEN_SESSION_KEY } from '../utils/introSession';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  normalizeTagsList,
  saveSettings,
} from '../utils/journalStorage';
import {
  addLearningGoal,
  computeBeforeAfterComparison,
  DEFAULT_LEARNING_MEMORY,
  isRevisionItemDue,
  loadLearningMemory,
  mergeLearningMemoryStates,
  recordRevisionReview,
  removeLearningGoal,
  scheduleRevisionItem,
  toggleLearningGoal,
  togglePathStepCompleted,
} from '../utils/learningMemoryStorage';
import { filterJournalEntries, runGlobalSearch } from '../utils/searchFilter';

describe('Suite K — Learning Memory, Spaced Revision, Paths, Tags, Code Walkthrough & Hinglish Explainer', () => {
  it('manages spaced revision intervals, duplicate guards, goals CRUD, and path checkpoints', () => {
    const baseTime = '2026-04-01T10:00:00.000Z';
    const scheduled = scheduleRevisionItem(
      DEFAULT_LEARNING_MEMORY,
      {
        sourceType: 'analyzer',
        sourceId: 'python-name-error',
        language: 'Python',
        title: 'NameError: total not defined',
        topic: 'Variables',
        errorCategory: 'Runtime Errors',
        codeSnippet: 'print(total)',
        explanation: 'total was used before assignment.',
        solution: 'Initialize total = 0 before printing.',
      },
      'balanced',
      baseTime
    );

    expect(scheduled.isDuplicate).toBe(false);
    expect(scheduled.item.status).toBe('Due');
    expect(isRevisionItemDue(scheduled.item, Date.parse(baseTime))).toBe(true);

    const dup = scheduleRevisionItem(
      scheduled.nextState,
      {
        sourceType: 'journal',
        language: 'Python',
        title: 'NameError: total not defined',
        topic: 'Variables',
        errorCategory: 'Runtime Errors',
        codeSnippet: 'print(total)',
        explanation: '',
        solution: '',
      },
      'balanced',
      baseTime
    );
    expect(dup.isDuplicate).toBe(true);

    // First review: improved -> Scheduled for 3 days later
    const afterImproved = recordRevisionReview(
      scheduled.nextState,
      scheduled.item.id,
      'improved',
      undefined,
      'balanced',
      baseTime
    );
    expect(afterImproved.revisionItems[0].status).toBe('Scheduled');
    expect(afterImproved.revisionItems[0].repetitionCount).toBe(1);

    // Second review: understood -> Understood (repetitionCount >= 2)
    const afterUnderstood = recordRevisionReview(
      afterImproved,
      scheduled.item.id,
      'understood',
      'Got it clear now',
      'balanced',
      baseTime
    );
    expect(afterUnderstood.revisionItems[0].status).toBe('Understood');
    expect(afterUnderstood.completedTopics).toContain('Python::Variables');

    // Goals CRUD & path step toggle
    let mem = addLearningGoal(
      afterUnderstood,
      { title: 'Master Rust ownership basics', language: 'Rust', targetTopic: 'Ownership' },
      baseTime
    );
    expect(mem.goals).toHaveLength(1);
    mem = toggleLearningGoal(mem, mem.goals[0].id, baseTime);
    expect(mem.goals[0].completed).toBe(true);
    mem = removeLearningGoal(mem, mem.goals[0].id);
    expect(mem.goals).toHaveLength(0);

    mem = togglePathStepCompleted(mem, 'rust-step-1', 'Rust', 'Ownership & Move Basics', baseTime);
    expect(mem.completedPathSteps).toContain('rust-step-1');
    expect(mem.studiedTopics).toContain('Rust::Ownership & Move Basics');
  });

  it('computes honest Before-and-After metrics only when sufficient history exists', () => {
    const tooFew = computeBeforeAfterComparison({
      entries: [],
      practiceHistory: [
        {
          id: 'p1',
          questionId: 'q1',
          sessionId: 'sess-1',
          language: 'Python',
          topic: 'Variables',
          mode: 'topic',
          isCorrect: true,
          attemptedAt: '2026-04-01T10:00:00.000Z',
        },
      ],
      arenaHistory: [],
      learningMemory: DEFAULT_LEARNING_MEMORY,
    });
    expect(tooFew.practiceFirstAccuracy).toBeNull();
    expect(tooFew.practiceDeltaPercent).toBeNull();

    const enough = computeBeforeAfterComparison({
      entries: [],
      practiceHistory: [
        {
          id: 'p1',
          questionId: 'q1',
          sessionId: 'sess-1',
          language: 'Python',
          topic: 'Variables',
          mode: 'topic',
          isCorrect: false,
          attemptedAt: '2026-04-01T10:00:00.000Z',
        },
        {
          id: 'p2',
          questionId: 'q2',
          sessionId: 'sess-1',
          language: 'Python',
          topic: 'Variables',
          mode: 'topic',
          isCorrect: false,
          attemptedAt: '2026-04-01T11:00:00.000Z',
        },
        {
          id: 'p3',
          questionId: 'q3',
          sessionId: 'sess-1',
          language: 'Python',
          topic: 'Variables',
          mode: 'topic',
          isCorrect: true,
          attemptedAt: '2026-04-02T10:00:00.000Z',
        },
        {
          id: 'p4',
          questionId: 'q4',
          sessionId: 'sess-1',
          language: 'Python',
          topic: 'Variables',
          mode: 'topic',
          isCorrect: true,
          attemptedAt: '2026-04-02T11:00:00.000Z',
        },
      ],
      arenaHistory: [],
      learningMemory: DEFAULT_LEARNING_MEMORY,
    });
    expect(enough.practiceFirstAccuracy).toBe(0);
    expect(enough.practiceRecentAccuracy).toBe(100);
    expect(enough.practiceDeltaPercent).toBe(100);
  });

  it('builds deterministic line-by-line beginner walkthroughs with explicit non-compiler disclosure', () => {
    const report = buildBeginnerCodeExplanation(
      'def greet(name):\n    if name:\n        print(name)',
      'Python'
    );
    expect(report).not.toBeNull();
    expect(report?.lineExplanations).toHaveLength(3);
    expect(report?.disclosure).toMatch(/does not run a compiler/i);
    expect(buildBeginnerCodeExplanation('   ', 'Python')).toBeNull();
  });

  it('normalizes journal tags, filters by tag, expands global search, and validates v2.1.0 backups', () => {
    expect(normalizeTagsList([' #loops ', 'loops', 'Null-Safety', ''])).toEqual([
      'loops',
      'Null-Safety',
    ]);

    const now = '2026-04-01T12:00:00.000Z';
    const entries = [
      {
        id: 'e-tag-1',
        language: 'Rust' as const,
        title: 'Borrow of moved value',
        category: 'Type Errors',
        errorMessage: 'error[E0382]: borrow of moved value',
        codeSnippet: 'let s = String::from("hi");',
        explanation: 'Ownership moved.',
        solution: 'Clone or borrow.',
        personalNote: '',
        tags: ['ownership', 'exam-prep'],
        status: 'Solved' as const,
        createdAt: now,
        updatedAt: now,
      },
    ];

    expect(
      filterJournalEntries(entries, {
        search: '',
        language: 'All',
        status: 'All',
        category: 'All',
        tag: 'ownership',
      })
    ).toHaveLength(1);

    const searchRes = runGlobalSearch(
      'ownership',
      ERROR_LIBRARY,
      entries,
      LESSONS,
      [],
      {
        practiceQuestions: PRACTICE_QUESTIONS,
        learningPaths: LEARNING_PATHS,
      }
    );
    expect(searchRes.learningPaths.length).toBeGreaterThan(0);

    // Validate v2.1.0 backup including learningMemory, tags, system theme, reducedMotion, revisionCadence
    const backup = validateImportedBugBookJson(
      JSON.stringify({
        app: 'BugBook',
        version: '2.1.0',
        exportedAt: now,
        entries,
        learningMemory: {
          schemaVersion: 1,
          goals: [
            {
              id: 'goal-1',
              title: 'Practice Rust borrow checker',
              language: 'Rust',
              completed: false,
              createdAt: now,
            },
          ],
          revisionItems: [],
          activityLog: [],
          studiedTopics: ['Rust::Ownership'],
          completedTopics: [],
          completedPathSteps: ['rust-step-1'],
        },
        settings: {
          theme: 'system',
          defaultLanguage: 'Rust',
          userName: 'Asha',
          selectedLanguages: ['Rust', 'Python'],
          showIntroOnStartup: false,
          reducedMotion: 'reduce',
          revisionCadence: 'intensive',
        },
      })
    );
    expect(backup.valid).toBe(true);
    expect(backup.entries[0].tags).toEqual(['ownership', 'exam-prep']);
    expect(backup.learningMemory?.goals).toHaveLength(1);
    expect(backup.settings?.theme).toBe('system');
    expect(backup.settings?.reducedMotion).toBe('reduce');
    expect(backup.settings?.revisionCadence).toBe('intensive');

    const merged = mergeLearningMemoryStates(DEFAULT_LEARNING_MEMORY, backup.learningMemory!);
    expect(merged.completedPathSteps).toContain('rust-step-1');
  });

  it('covers all 9 languages in Structured Learning Paths, Hinglish Explainer Modal, and Settings preferences', async () => {
    for (const lang of SUPPORTED_LANGUAGE_NAMES) {
      expect(LEARNING_PATHS.some((p) => p.language === lang)).toBe(true);
    }

    sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
    saveSettings({
      ...DEFAULT_SETTINGS,
      showIntroOnStartup: false,
      theme: 'dark',
    });

    const user = userEvent.setup();
    render(<App />);

    // Open Hinglish Explainer directly from Dashboard
    await user.click(await screen.findByRole('button', { name: /Watch Hinglish Explainer/i }));
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByText(/BugBook Product Explainer · Hinglish Storyboard \(50s\)/i)
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/SCENE 01 \/ 05/i)).toBeInTheDocument();
    expect(
      within(dialog).getByText(/does not render or synthesize a downloadable binary MP4/i)
    ).toBeInTheDocument();

    // Switch to Scene 3
    await user.click(within(dialog).getByRole('button', { name: /0:20 – 0:30/i }));
    expect(within(dialog).getByText(/SCENE 03 \/ 05/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Close product explainer/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Learn Programming -> Structured Learning Paths -> complete a checkpoint
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Learn Programming' }));
    await user.click(await screen.findByRole('tab', { name: /Structured Learning Paths/i }));
    expect(screen.getByText(/Python Debugging & Foundations Track/i)).toBeInTheDocument();

    const markBtns = screen.getAllByRole('button', { name: /Mark Checkpoint Complete/i });
    await user.click(markBtns[0]);
    expect(loadLearningMemory().completedPathSteps).toContain('py-step-1');

    // Settings -> System theme + Reduced Motion + Reset Preferences
    await user.click(within(nav).getByRole('button', { name: 'Settings' }));
    await user.click(screen.getByRole('button', { name: /^System$/i }));
    expect(loadSettings().theme).toBe('system');

    await user.click(screen.getByRole('button', { name: /^Reduced Motion$/i }));
    expect(loadSettings().reducedMotion).toBe('reduce');
    expect(document.documentElement.classList.contains('bb-reduce-motion')).toBe(true);
  });
});
