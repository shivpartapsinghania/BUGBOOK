import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ERROR_LIBRARY } from '../data/errorLibrary';
import {
  isPlannedLanguage,
  isSupportedLanguage,
  PLANNED_LANGUAGE_NAMES,
  PLANNED_LANGUAGES,
  SUPPORTED_LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
} from '../languages/registry';
import { ErrorAnalyzerPage } from '../pages/ErrorAnalyzerPage';
import { ErrorLibraryPage } from '../pages/ErrorLibraryPage';
import { analyzeErrorInput } from '../utils/errorMatcher';
import { validateImportedBugBookJson } from '../utils/exportImport';

describe('Suite I — Multi-Language Registry, Engine, Static Analysis & UI', () => {
  it('registers exactly 9 active supported languages and 6 disabled planned languages cleanly', () => {
    expect(SUPPORTED_LANGUAGE_NAMES).toEqual([
      'Python',
      'Java',
      'JavaScript',
      'C',
      'C++',
      'C#',
      'PHP',
      'Go',
      'Rust',
    ]);
    expect(PLANNED_LANGUAGE_NAMES).toEqual([
      'Kotlin',
      'TypeScript',
      'Swift',
      'Ruby',
      'SQL',
      'R',
    ]);

    for (const lang of SUPPORTED_LANGUAGES) {
      expect(lang.supportStatus).toBe('supported');
      expect(lang.errorLibraryItems.length).toBeGreaterThanOrEqual(6);
      expect(isSupportedLanguage(lang.name)).toBe(true);
      expect(isPlannedLanguage(lang.name)).toBe(false);
    }

    for (const planned of PLANNED_LANGUAGES) {
      expect(planned.supportStatus).toBe('planned');
      expect(planned.errorLibraryItems).toHaveLength(0);
      expect(isSupportedLanguage(planned.name)).toBe(false);
      expect(isPlannedLanguage(planned.name)).toBe(true);
    }

    expect(ERROR_LIBRARY).toHaveLength(84);
    for (const item of ERROR_LIBRARY) {
      expect(item.topic).toBeTruthy();
      expect(item.errorType).toBeTruthy();
      expect(item.severity).toBeTruthy();
      expect(item.relatedConcept).toBeTruthy();
      expect(item.stepByStepSolution.length).toBeGreaterThan(0);
    }
  });

  it('diagnoses C, C++, C#, PHP, Go, and Rust compiler & runtime messages with evidenced locations', () => {
    const cRes = analyzeErrorInput({
      language: 'C',
      code: 'int age;\nscanf("%d", age);',
      errorMessage:
        "main.c:2:13: warning: format '%d' expects argument of type 'int *', but argument 2 has type 'int' [-Wformat=]",
    });
    expect(cRes.matched).toBe(true);
    expect(cRes.errorItem?.id).toBe('c-format-specifier');
    expect(cRes.fileName).toBe('main.c');
    expect(cRes.lineNumber).toBe(2);
    expect(cRes.columnNumber).toBe(13);
    expect(cRes.compilerVerified).toBe(false);
    expect(cRes.diagnosticKind).toBe('Pattern Detected');

    const cppRes = analyzeErrorInput({
      language: 'C++',
      code: 'std::vector<int> nums = {1, 2, 3};\nstd::cout << nums.at(5);',
      errorMessage:
        'terminate called after throwing an instance of \'std::out_of_range\'\n  what():  vector::_M_range_check',
    });
    expect(cppRes.matched).toBe(true);
    expect(cppRes.errorItem?.id).toBe('cpp-vector-string-out-of-range');

    const csharpRes = analyzeErrorInput({
      language: 'C#',
      code: 'string name = null;\nConsole.WriteLine(name.Length);',
      errorMessage:
        'Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.\n   at Program.Main() in Program.cs:line 2',
    });
    expect(csharpRes.matched).toBe(true);
    expect(csharpRes.errorItem?.id).toBe('csharp-null-reference');
    expect(csharpRes.lineNumber).toBe(2);

    const phpRes = analyzeErrorInput({
      language: 'PHP',
      code: '<?php\n$user = ["name" => "Ada"];\necho $user["email"];',
      errorMessage:
        'Warning: Undefined array key "email" in /var/www/html/index.php on line 3',
    });
    expect(phpRes.matched).toBe(true);
    expect(phpRes.errorItem?.id).toBe('php-undefined-array-key');
    expect(phpRes.lineNumber).toBe(3);

    const goRes = analyzeErrorInput({
      language: 'Go',
      code: 'var scores map[string]int\nscores["ada"] = 100',
      errorMessage:
        'panic: assignment to entry in nil map\n\ngoroutine 1 [running]:\nmain.go:2 +0x25',
    });
    expect(goRes.matched).toBe(true);
    expect(goRes.errorItem?.id).toBe('go-slice-map-error');
    expect(goRes.fileName).toBe('main.go');
    expect(goRes.lineNumber).toBe(2);

    const rustRes = analyzeErrorInput({
      language: 'Rust',
      code: 'let text = String::from("bugbook");\nlet moved = text;\nprintln!("{}", text);',
      errorMessage:
        'error[E0382]: borrow of moved value: `text`\n --> src/main.rs:3:16',
    });
    expect(rustRes.matched).toBe(true);
    expect(rustRes.errorItem?.id).toBe('rust-ownership-moved');
    expect(rustRes.fileName).toBe('main.rs');
    expect(rustRes.lineNumber).toBe(3);
    expect(rustRes.columnNumber).toBe(16);
  });

  it('performs code-only static heuristics for newly added languages without guessing clean code', () => {
    const cScanf = analyzeErrorInput({
      language: 'C',
      code: '#include <stdio.h>\nint main() {\n  int x;\n  scanf("%d", x);\n  return 0;\n}',
      errorMessage: '',
    });
    expect(cScanf.matched).toBe(true);
    expect(cScanf.errorItem?.id).toBe('c-format-specifier');
    expect(cScanf.diagnosticKind).toBe('Static Analysis Result');
    expect(cScanf.lineNumber).toBe(4);
    expect(cScanf.compilerVerified).toBe(false);

    const cppHeader = analyzeErrorInput({
      language: 'C++',
      code: 'int main() {\n  vector<int> nums;\n  return 0;\n}',
      errorMessage: '',
    });
    expect(cppHeader.matched).toBe(true);
    expect(cppHeader.errorItem?.id).toBe('cpp-stl-misuse');
    expect(cppHeader.diagnosticKind).toBe('Static Analysis Result');

    const goNilMap = analyzeErrorInput({
      language: 'Go',
      code: 'package main\nfunc main() {\n  var m map[string]int\n  m["a"] = 1\n}',
      errorMessage: '',
    });
    expect(goNilMap.matched).toBe(true);
    expect(goNilMap.errorItem?.id).toBe('go-slice-map-error');
    expect(goNilMap.lineNumber).toBe(4);

    // Clean valid Rust code must NOT trigger false positives
    const cleanRust = analyzeErrorInput({
      language: 'Rust',
      code: 'fn main() {\n    let x = 5;\n    println!("Value is {}", x);\n}',
      errorMessage: '',
    });
    expect(cleanRust.matched).toBe(false);
    expect(cleanRust.diagnosticKind).toBe('Uncertain Diagnosis');
    expect(cleanRust.compilerVerified).toBe(false);
    expect(cleanRust.uncertaintyReason).toBeTruthy();
    expect(cleanRust.requestedContext).toBeTruthy();

    // Unrelated informational output must return Uncertain Diagnosis
    const nonError = analyzeErrorInput({
      language: 'Go',
      code: '',
      errorMessage: 'Build completed successfully in 120ms',
    });
    expect(nonError.matched).toBe(false);
    expect(nonError.diagnosticKind).toBe('Uncertain Diagnosis');
  });

  it('detects cross-language mismatches for newly added languages and keeps planned languages blocked from imports', () => {
    const rustInPython = analyzeErrorInput({
      language: 'Python',
      code: '',
      errorMessage: 'error[E0382]: borrow of moved value: `items`',
    });
    expect(rustInPython.matched).toBe(false);
    expect(rustInPython.suggestedLanguage).toBe('Rust');
    expect(rustInPython.suggestedLanguageReason).toBeTruthy();

    const plannedImport = validateImportedBugBookJson(
      JSON.stringify({
        entries: [
          {
            id: 'k-1',
            language: 'Kotlin',
            title: 'NullPointer',
            category: 'Runtime Errors',
            status: 'Unsolved',
          },
        ],
      })
    );
    expect(plannedImport.valid).toBe(false);
    expect(plannedImport.errorMessage).toMatch(/unsupported language/i);
  });

  it('supports searchable LanguageSelector (active vs disabled Planned) and ErrorLibrary multi-language filters', async () => {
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

    const selectorButton = screen.getByRole('button', {
      name: /Programming Language/i,
    });
    await user.click(selectorButton);

    // Planned languages appear disabled inside selector
    expect(screen.getByText(/Planned \/ Not Yet Active/i)).toBeInTheDocument();
    const plannedKotlin = screen.getByText('Kotlin').closest('[aria-disabled="true"]');
    expect(plannedKotlin).toHaveAttribute('aria-disabled', 'true');

    // Search by extension .rs and select Rust
    const searchInput = screen.getByLabelText('Search programming languages');
    await user.type(searchInput, '.rs');
    await user.click(screen.getByRole('option', { name: /Rust/i }));

    await user.click(await screen.findByRole('button', { name: 'Rust Example' }));
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Use of moved value/i)).toBeInTheDocument();
      },
      { timeout: 1500 }
    );
    expect(screen.getAllByText(/Pattern Detected/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/local compiler \/ linter was not run/i)).toBeInTheDocument();

    // Verify ErrorLibraryPage renders 79 items and filters by Go + Topic
    render(
      <ErrorLibraryPage
        items={ERROR_LIBRARY}
        selectedError={null}
        onSelectError={vi.fn()}
        onPracticeInAnalyzer={vi.fn()}
        onSaveToJournal={vi.fn()}
        onToast={vi.fn()}
      />
    );

    expect(screen.getByText(/Showing 84 of 84 curated errors/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Filter by language'), 'Go');
    expect(screen.getByText(/Showing 8 of 84 curated errors/i)).toBeInTheDocument();
    expect(screen.getByText(/Slice index out of range \/ Nil map panic/i)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Filter by topic'), 'Slices & Maps');
    expect(screen.getByText(/Showing 1 of 84 curated errors/i)).toBeInTheDocument();
  });

  it('connects Rust Error Analysis -> Save to Journal -> Mistake Patterns -> Learning Profile stats', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Error Analyzer' }));
    await user.click(await screen.findByRole('button', { name: 'Rust Example' }));
    await user.click(screen.getByRole('button', { name: /Analyze Code \/ Error/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Use of moved value/i)).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    await user.click(screen.getByRole('button', { name: /Save to Journal/i }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /Save Entry/i }));

    // Verify Mistake Patterns picks up Rust -> Ownership & Borrowing
    await user.click(screen.getByRole('button', { name: 'Mistake Patterns' }));
    expect(
      await screen.findByRole('button', { name: /Rust · Ownership & Borrowing/i })
    ).toBeInTheDocument();

    // Verify My Progress updates Language Distribution and Learning Profile with Rust
    await user.click(screen.getByRole('button', { name: 'My Progress' }));
    expect(screen.getAllByText(/100%/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rust').length).toBeGreaterThan(0);
  });
});
