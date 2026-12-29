import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorAnalyzerPage } from '../pages/ErrorAnalyzerPage';
import { analyzeErrorInput } from '../utils/errorMatcher';

describe('Error Analyzer privacy disclosure', () => {
  it('explains local analysis and AI provider data sharing', () => {
    render(
      <ErrorAnalyzerPage
        defaultLanguage="Python"
        onSaveToJournal={vi.fn()}
        onOpenLibraryError={vi.fn()}
        onBrowseLibrary={vi.fn()}
        onToast={vi.fn()}
      />
    );

    expect(screen.getByText(/Local analysis runs on this device/i)).toBeInTheDocument();
    expect(screen.getByText(/sent to the BUGBOOK server/i)).toBeInTheDocument();
    expect(screen.getByText(/configured backup provider may also receive your code/i)).toBeInTheDocument();
    expect(screen.getByText(/passwords, API keys, personal data, or confidential source code/i)).toBeInTheDocument();
  });
});

describe('Suite A — Error Analyzer Engine & UI', () => {
  it('matches known Java, Python, and JavaScript error messages with full analysis metadata', () => {
    const javaRes = analyzeErrorInput({
      language: 'Java',
      code: 'String s = null;\nSystem.out.println(s.length());',
      errorMessage: 'Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because "s" is null at Main.java:2',
    });
    expect(javaRes.matched).toBe(true);
    expect(javaRes.errorItem?.id).toBe('java-null-pointer');
    expect(javaRes.lineNumber).toBe(2);
    expect(javaRes.probableCause).toBeTruthy();
    expect(javaRes.relatedConcepts?.length).toBeGreaterThan(0);

    const pyRes = analyzeErrorInput({
      language: 'Python',
      code: 'print(total)',
      errorMessage: 'Traceback (most recent call last):\n  File "app.py", line 1, in <module>\nNameError: name \'total\' is not defined',
    });
    expect(pyRes.matched).toBe(true);
    expect(pyRes.errorItem?.id).toBe('python-name-error');
    expect(pyRes.extractedSymbol).toBe('total');
    expect(pyRes.lineNumber).toBe(1);

    const jsRes = analyzeErrorInput({
      language: 'JavaScript',
      code: 'const x = 1;\nx = 2;',
      errorMessage: 'TypeError: Assignment to constant variable.',
    });
    expect(jsRes.matched).toBe(true);
    expect(jsRes.errorItem?.id).toBe('js-assignment-to-const');
  });

  it('matches partial Java aliases fixed in errorMatcher', () => {
    const arr = analyzeErrorInput({
      language: 'Java',
      code: '',
      errorMessage: 'ArrayIndexOutOfBounds',
    });
    expect(arr.matched).toBe(true);
    expect(arr.errorItem?.id).toBe('java-array-index-out-of-bounds');

    const str = analyzeErrorInput({
      language: 'Java',
      code: '',
      errorMessage: 'StringIndexOutOfBounds',
    });
    expect(str.matched).toBe(true);
    expect(str.errorItem?.id).toBe('java-string-index-out-of-bounds');

    const arith = analyzeErrorInput({
      language: 'Java',
      code: '',
      errorMessage: 'ArithmeticException',
    });
    expect(arith.matched).toBe(true);
    expect(arith.errorItem?.id).toBe('java-arithmetic-exception');
  });

  it('supports code-only heuristic matching without error message', () => {
    const missingSemi = analyzeErrorInput({
      language: 'Java',
      code: 'public class Main {\n  public static void main(String[] args) {\n    int x = 5\n  }\n}',
      errorMessage: '',
    });
    expect(missingSemi.matched).toBe(true);
    expect(missingSemi.errorItem?.id).toBe('java-missing-semicolon');
    expect(missingSemi.confidenceLabel).toBe('Code Heuristic Match');
    expect(missingSemi.lineNumber).toBe(3);

    const mixedIndent = analyzeErrorInput({
      language: 'Python',
      code: 'if True:\n    print("a")\n\tprint("b")',
      errorMessage: '',
    });
    expect(mixedIndent.matched).toBe(true);
    expect(mixedIndent.errorItem?.id).toBe('python-indentation-error');
  });

  it('suggests the right language on cross-language mismatch and returns honest fallback for unknown errors', () => {
    const crossLang = analyzeErrorInput({
      language: 'Python',
      code: '',
      errorMessage: 'java.lang.NullPointerException: Cannot invoke "String.length()"',
    });
    expect(crossLang.matched).toBe(false);
    expect(crossLang.suggestedLanguage).toBe('Java');

    const unknown = analyzeErrorInput({
      language: 'JavaScript',
      code: 'const a = 1;',
      errorMessage: 'CustomInternalFailure4092: unexpected widget state',
    });
    expect(unknown.matched).toBe(false);
    expect(unknown.confidenceLabel).toBe('Unrecognized');
    expect(unknown.suggestedLanguage).toBeUndefined();
  });

  it('renders analyzer workspace, validates empty submit, and displays all analysis sections', async () => {
    const user = userEvent.setup();
    const onSaveToJournal = vi.fn();

    render(
      <ErrorAnalyzerPage
        defaultLanguage="Python"
        onSaveToJournal={onSaveToJournal}
        onOpenLibraryError={vi.fn()}
        onBrowseLibrary={vi.fn()}
        onToast={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Paste your code or an error message before starting an analysis/i);

    await user.click(screen.getByRole('button', { name: 'Python Example' }));
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    await waitFor(
      () => {
        expect(screen.getByText('NameError')).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    expect(screen.getByText(/Code Location: Line 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Probable Cause:/i)).toBeInTheDocument();
    expect(screen.getByText('Simple Explanation')).toBeInTheDocument();
    expect(screen.getByText('Why It Happened')).toBeInTheDocument();
    expect(screen.getByText('Step-by-Step Fix')).toBeInTheDocument();
    expect(screen.getByText('How to Prevent This Next Time')).toBeInTheDocument();
    expect(screen.getByText(/Related Concepts:/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Save to Journal/i }));
    expect(onSaveToJournal).toHaveBeenCalledTimes(1);
    expect(onSaveToJournal.mock.calls[0][0].language).toBe('Python');
  });


  it('allows code-only analysis without requiring a compiler/runtime message', async () => {
    const user = userEvent.setup();
    render(
      <ErrorAnalyzerPage
        defaultLanguage="Python"
        onSaveToJournal={vi.fn()}
        onOpenLibraryError={vi.fn()}
        onBrowseLibrary={vi.fn()}
        onToast={vi.fn()}
      />
    );
    await user.type(screen.getByLabelText(/Code Editor/i), 'if True:\n    print("a")\n\tprint("b")');
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));
    await waitFor(() => expect(screen.getByText('IndentationError')).toBeInTheDocument(), { timeout: 1500 });
    expect(screen.getByText(/No compiler or runtime error message was provided/i)).toBeInTheDocument();
  });

  it('offers an explicit AI code review and reports missing provider configuration safely', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'No AI provider configured.' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    render(
      <ErrorAnalyzerPage
        defaultLanguage="Python"
        onSaveToJournal={vi.fn()}
        onOpenLibraryError={vi.fn()}
        onBrowseLibrary={vi.fn()}
        onToast={vi.fn()}
      />
    );
    await user.type(screen.getByLabelText(/Code Editor/i), 'print("hello")');
    await user.click(screen.getByRole('button', { name: /AI Review Code/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/No AI provider configured/i));
    expect(fetchMock).toHaveBeenCalledWith('/api/ai/debug', expect.objectContaining({ method: 'POST' }));
    vi.unstubAllGlobals();
  });


  it('copies the generated Python fix shown in the UI', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const submittedCode = [
      'def calculate_average(total, count):',
      '    average = total / count',
      '    return average',
      '',
      'total_marks = 450',
      'number_of_subjects = 0',
      'result = calculate_average(total_marks, number_of_subjects)',
      'print("Average:", result)',
    ].join('\n');

    render(
      <ErrorAnalyzerPage
        defaultLanguage="Python"
        onSaveToJournal={vi.fn()}
        onOpenLibraryError={vi.fn()}
        onBrowseLibrary={vi.fn()}
        onToast={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/Code Editor/i), submittedCode);
    await user.type(
      screen.getByLabelText(/Compiler or Runtime Error Message/i),
      'ZeroDivisionError: division by zero'
    );
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    const suggestedFix = [
      'def calculate_average(total, count):',
      '    if count == 0:',
      '        return None',
      '',
      '    average = total / count',
      '    return average',
      '',
      'total_marks = 450',
      'number_of_subjects = 0',
      'result = calculate_average(total_marks, number_of_subjects)',
      'print("Average:", result)',
    ].join('\n');

    await waitFor(() => {
      expect(screen.getByText('Suggested Fix for Your Submitted Code')).toBeInTheDocument();
    });

    const codeLabel = screen.getByText(
      'Suggested Fix for Your Submitted Code'
    );
    const codeBlock = codeLabel.closest('.rounded-xl');

    const renderedCode = Array.from(
      codeBlock?.querySelectorAll('tbody tr') ?? []
    )
      .map((row) => {
        const line = row.querySelectorAll('td')[1]?.textContent ?? '';
        return line.trim() === '' ? '' : line;
      })
      .join('\n');

    expect(renderedCode).toBe(suggestedFix);

    await user.click(
      within(codeBlock as HTMLElement).getByRole('button', {
        name: 'Copy code snippet',
      })
    );

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(suggestedFix);
    });
  });

});
