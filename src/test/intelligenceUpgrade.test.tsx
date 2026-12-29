import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ERROR_LIBRARY } from '../data/errorLibrary';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import { SUPPORTED_LANGUAGE_NAMES } from '../languages/registry';
import {
  analyzeWithProviderFallback,
  getActiveIntelligenceProvider,
  RemoteServerAIProvider,
} from '../services/aiProvider';
import { analyzeErrorInput } from '../utils/errorMatcher';
import { buildThreeLevelExplanation } from '../utils/explanationEngine';
import {
  loadSavedLibraryErrors,
  saveAnalyzedErrorToLibrary,
} from '../utils/libraryStorage';
import { generatePracticeQuestions } from '../utils/practiceEngine';
import { parseStackTrace } from '../utils/stackTraceParser';

describe('Suite J — Intelligence Upgrade: Rules, Stack Traces, 3-Level Explanations, Provider, Library & Practice', () => {
  it('diagnoses new Go concurrency/interface, C# async/OOP, and C memory-management rules + static checks', () => {
    const goDeadlock = analyzeErrorInput({
      language: 'Go',
      code: 'ch := make(chan int)\nch <- 42',
      errorMessage: 'fatal error: all goroutines are asleep - deadlock!\n\ngoroutine 1 [chan send]:\nmain.go:2 +0x25',
    });
    expect(goDeadlock.matched).toBe(true);
    expect(goDeadlock.errorItem?.id).toBe('go-goroutine-concurrency');

    const goStaticChan = analyzeErrorInput({
      language: 'Go',
      code: 'package main\nfunc main() {\n  ch := make(chan int)\n  ch <- 1\n}',
      errorMessage: '',
    });
    expect(goStaticChan.matched).toBe(true);
    expect(goStaticChan.errorItem?.id).toBe('go-goroutine-concurrency');
    expect(goStaticChan.diagnosticKind).toBe('Static Analysis Result');

    const csAsync = analyzeErrorInput({
      language: 'C#',
      code: 'public void Load() { await Task.Delay(100); }',
      errorMessage: "error CS4033: The 'await' operator can only be used within an async method.",
    });
    expect(csAsync.matched).toBe(true);
    expect(csAsync.errorItem?.id).toBe('csharp-async-await');

    const cDoubleFree = analyzeErrorInput({
      language: 'C',
      code: '#include <stdlib.h>\nint main() {\n  int *p = malloc(sizeof(int));\n  free(p);\n  free(p);\n  return 0;\n}',
      errorMessage: '',
    });
    expect(cDoubleFree.matched).toBe(true);
    expect(cDoubleFree.errorItem?.id).toBe('c-memory-management');
    expect(cDoubleFree.lineNumber).toBe(5);
  });

  it('parses multi-frame stack traces accurately and flags incomplete traces without fabrication', () => {
    const pyTrace = parseStackTrace(
      [
        'Traceback (most recent call last):',
        '  File "/app/main.py", line 18, in <module>',
        '  File "/app/service.py", line 7, in compute_average',
        'ZeroDivisionError: division by zero',
      ].join('\n'),
      'Python'
    );
    expect(pyTrace.hasStackTrace).toBe(true);
    expect(pyTrace.exceptionType).toBe('ZeroDivisionError');
    expect(pyTrace.frames).toHaveLength(2);
    expect(pyTrace.primaryFrame?.fileName).toBe('service.py');
    expect(pyTrace.primaryFrame?.lineNumber).toBe(7);
    expect(pyTrace.primaryFrame?.functionName).toBe('compute_average');
    expect(pyTrace.isIncomplete).toBe(false);

    const javaTrace = parseStackTrace(
      [
        'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()"',
        '  at java.base/java.lang.String.length(String.java:10)',
        '  at com.app.UserService.formatName(UserService.java:24)',
        '  at com.app.Main.main(Main.java:9)',
      ].join('\n'),
      'Java'
    );
    expect(javaTrace.hasStackTrace).toBe(true);
    expect(javaTrace.frames).toHaveLength(3);
    expect(javaTrace.primaryFrame?.fileName).toBe('UserService.java');
    expect(javaTrace.primaryFrame?.lineNumber).toBe(24);
    expect(javaTrace.primaryFrame?.isUserCode).toBe(true);

    const truncated = parseStackTrace(
      'Traceback (most recent call last):\n  File "app.py", line 4\n... 3 more',
      'Python'
    );
    expect(truncated.isIncomplete).toBe(true);
    expect(truncated.completenessNotes.length).toBeGreaterThan(0);
    expect(truncated.exceptionType).toBeUndefined();
  });

  it('builds consistent 3-level explanations and discloses missing code/error context honestly', () => {
    const item = ERROR_LIBRARY.find((e) => e.id === 'python-name-error')!;
    const levels = buildThreeLevelExplanation({
      item,
      fileName: 'app.py',
      lineNumber: 3,
      extractedSymbol: 'total',
      hasUserCode: false,
      hasErrorMessage: true,
    });

    expect(levels.beginner.depth).toBe('Beginner');
    expect(levels.intermediate.depth).toBe('Intermediate');
    expect(levels.deepDive.depth).toBe('Deep Dive');
    expect(levels.beginner.howToCorrect).toMatch(/no source code snippet was pasted/i);
    expect(levels.beginner.whatHappened).toContain('total');
    expect(levels.deepDive.whyItHappened).not.toBe(levels.beginner.whyItHappened);
  });

  it('reports local rule-based provider truthfully and falls back cleanly if remote proxy fails', async () => {
    const localProvider = getActiveIntelligenceProvider();
    expect(localProvider.isConfigured()).toBe(true);
    expect(localProvider.getMetadata().isLiveAIModel).toBe(false);
    expect(localProvider.getMetadata().capabilities.aiModelReasoning).toBe(false);

    const unconfiguredRemote = new RemoteServerAIProvider(null);
    expect(unconfiguredRemote.isConfigured()).toBe(false);
    await expect(
      unconfiguredRemote.analyze({
        language: 'Python',
        code: '',
        errorMessage: 'NameError: name "x" is not defined',
      })
    ).rejects.toThrow(/not connected/i);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    try {
      const outcome = await analyzeWithProviderFallback(
        {
          language: 'Python',
          code: 'print(x)',
          errorMessage: "NameError: name 'x' is not defined",
        },
        '/api/analyze'
      );
      expect(outcome.result.matched).toBe(true);
      expect(outcome.result.providerMetadata?.isLiveAIModel).toBe(false);
      expect(outcome.fallbackNotice).toMatch(/local rule-based/i);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('covers all 9 languages in Practice Studio with learningObjective and session deduplication', () => {
    for (const lang of SUPPORTED_LANGUAGE_NAMES) {
      const langQuestions = PRACTICE_QUESTIONS.filter((q) => q.language === lang);
      expect(langQuestions.length).toBeGreaterThanOrEqual(3);
    }

    const goPractice = generatePracticeQuestions({
      mode: 'topic',
      entries: [],
      selectedLanguage: 'Go',
      selectedTopic: 'All',
    });
    expect(goPractice.questions.length).toBeGreaterThanOrEqual(3);
    expect(goPractice.questions[0].learningObjective).toBeTruthy();

    const firstId = goPractice.questions[0].id;
    const deduped = generatePracticeQuestions({
      mode: 'topic',
      entries: [],
      selectedLanguage: 'Go',
      selectedTopic: 'All',
      excludeQuestionIds: [firstId],
    });
    expect(deduped.questions[0].id).not.toBe(firstId);
  });

  it('deduplicates saved library errors and persists Save to Library -> Error Library -> Delete across renders', async () => {
    const baseItem = ERROR_LIBRARY[0];
    const firstSave = saveAnalyzedErrorToLibrary([], ERROR_LIBRARY, {
      name: `${baseItem.name} (customVar)`,
      language: baseItem.language,
      category: baseItem.category,
      difficulty: baseItem.difficulty,
      topic: baseItem.topic,
      errorType: baseItem.errorType,
      severity: baseItem.severity,
      shortExplanation: baseItem.shortExplanation,
      definition: baseItem.definition,
      simpleExplanation: baseItem.simpleExplanation,
      commonCauses: baseItem.commonCauses,
      incorrectCode: 'customVar.test()',
      correctedCode: baseItem.correctedCode,
      stepByStepSolution: baseItem.stepByStepSolution,
      preventionTips: baseItem.preventionTips,
      learningTip: baseItem.learningTip,
      relatedConcept: baseItem.relatedConcept,
      matchPatterns: [],
      relatedErrorIds: [],
    });
    expect(firstSave.isDuplicate).toBe(false);
    expect(firstSave.nextSavedItems).toHaveLength(1);

    const dupSave = saveAnalyzedErrorToLibrary(
      firstSave.nextSavedItems,
      [...firstSave.nextSavedItems, ...ERROR_LIBRARY],
      {
        name: `${baseItem.name} (customVar)`,
        language: baseItem.language,
        category: baseItem.category,
        difficulty: baseItem.difficulty,
        shortExplanation: baseItem.shortExplanation,
        definition: baseItem.definition,
        simpleExplanation: baseItem.simpleExplanation,
        commonCauses: baseItem.commonCauses,
        incorrectCode: 'customVar.test()',
        correctedCode: baseItem.correctedCode,
        stepByStepSolution: baseItem.stepByStepSolution,
        preventionTips: baseItem.preventionTips,
        learningTip: baseItem.learningTip,
        matchPatterns: [],
        relatedErrorIds: [],
      }
    );
    expect(dupSave.isDuplicate).toBe(true);

    localStorage.clear();
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Error Analyzer' }));
    await user.click(await screen.findByRole('button', { name: 'Go Example' }));
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Explanation Depth:/i)).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    // Toggle depth tabs cleanly
    await user.click(screen.getByRole('tab', { name: 'Deep Dive' }));
    expect(screen.getByRole('tab', { name: 'Deep Dive' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Save analyzed error to Error Library
    await user.click(screen.getByRole('button', { name: /Save to Library/i }));
    expect(loadSavedLibraryErrors()).toHaveLength(1);

    // Navigate to Error Library and verify Saved filter + Remove action
    await user.click(screen.getByRole('button', { name: 'Error Library' }));
    expect(screen.getByText(/85 errors \(1 saved\)/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /My Saved \(1\)/i }));

    const removeBtn = screen.getByRole('button', { name: /Remove saved error/i });
    await user.click(removeBtn);
    expect(loadSavedLibraryErrors()).toHaveLength(0);
  });
});
