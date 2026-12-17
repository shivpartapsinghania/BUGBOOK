import { describe, expect, it } from 'vitest';
import { analyzeErrorInput } from '../utils/errorMatcher';
import { generateSuggestedCodeFix } from '../utils/suggestedCodeFix';

describe('Suggested Code Fix Engine', () => {
  it('corrects the submitted Python code for an off-by-one IndexError', () => {
    const code = 'items = [1, 2, 3]\nfor i in range(len(items) + 1):\n    print(items[i])';

    const result = analyzeErrorInput({
      language: 'Python',
      code,
      errorMessage: 'IndexError: list index out of range',
    });

    const fix = generateSuggestedCodeFix(result, code);

    expect(fix?.source).toBe('submitted-code');
    expect(fix?.code).toContain('range(len(items))');
    expect(fix?.code).not.toContain('range(len(items) + 1)');
  });

  it('adds a zero-divisor guard to a function parameter', () => {
    const code = [
      'def calculate_average(total, count):',
      '    average = total / count',
      '    return average',
      '',
      'total_marks = 450',
      'number_of_subjects = 0',
      'result = calculate_average(total_marks, number_of_subjects)',
    ].join('\n');

    const result = analyzeErrorInput({
      language: 'Python',
      code,
      errorMessage: 'ZeroDivisionError: division by zero',
    });

    const fix = generateSuggestedCodeFix(result, code);

    expect(fix?.code).toContain('if count == 0:');
    expect(fix?.code).toContain('return None');
    expect(fix?.code).toContain('average = total / count');
    expect(fix?.source).toBe('submitted-code');
  });

  it('does not modify code when the divisor is not a function parameter', () => {
    const code = 'average = total / count';

    const result = analyzeErrorInput({
      language: 'Python',
      code,
      errorMessage: 'ZeroDivisionError: division by zero',
    });

    expect(generateSuggestedCodeFix(result, code)).toBeNull();
  });

  it('does not create a correction for an unmatched error', () => {
    const result = analyzeErrorInput({
      language: 'Python',
      code: 'print("hello")',
      errorMessage: 'CustomUnknownError123',
    });

    expect(generateSuggestedCodeFix(result, 'print("hello")')).toBeNull();
  });
});
