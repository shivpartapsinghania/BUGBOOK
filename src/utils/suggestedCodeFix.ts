
import type { AnalysisResult } from '../types/bugbook';

export interface SuggestedCodeFix {
  code: string;
  label: string;
  source: 'submitted-code';
}

export function generateSuggestedCodeFix(
  result: AnalysisResult,
  submittedCode: string
): SuggestedCodeFix | null {
  if (!result.matched || !result.errorItem || !submittedCode.trim()) {
    return null;
  }

  if (result.language !== 'Python') {
    return null;
  }

  // Fix 1: Python IndexError (off-by-one)
  if (result.errorItem.id === 'python-index-error') {
    const pattern =
      /range\s*\(\s*len\(\s*(\w+)\s*\)\s*\+\s*1\s*\)/;

    if (!pattern.test(submittedCode)) return null;

    return {
      code: submittedCode.replace(pattern, 'range(len($1))'),
      label: 'Suggested Fix for Your Submitted Code',
      source: 'submitted-code',
    };
  }

  // Fix 2: Python ZeroDivisionError
  if (
    /zero.?division/i.test(result.errorItem.name) ||
    /division by zero/i.test(result.errorItem.name)
  ) {
    const lines = submittedCode.split('\n');

    const functionPattern =
      /^(\s*)def\s+\w+\s*\(([^)]*)\)\s*:/;

    for (let i = 0; i < lines.length; i++) {
      const match = lines[i].match(functionPattern);

      if (!match) continue;

      const indentation = match[1];
      const parameters = match[2]
        .split(',')
        .map((parameter) =>
          parameter.trim().split('=')[0].trim()
        );

      const divisionPattern =
        /^\s*(\w+)\s*=\s*.+\/\s*(\w+)\s*$/;

      for (let j = i + 1; j < lines.length; j++) {
        const divisionMatch = lines[j].match(divisionPattern);

        if (!divisionMatch) continue;

        const divisor = divisionMatch[2];

        if (!parameters.includes(divisor)) continue;

        const bodyIndent = lines[j].match(/^(\s*)/)?.[1] ?? '';

        const guardIndent = bodyIndent;

        if (
          lines.slice(i + 1, j).some((line) =>
            new RegExp(
              `^\\s*if\\s+${divisor}\\s*==\\s*0\\s*:`
            ).test(line)
          )
        ) {
          return null;
        }

        lines.splice(
          j,
          0,
          `${guardIndent}if ${divisor} == 0:`,
          `${guardIndent}    return None`,
          ""
        );

        return {
          code: lines.join('\n'),
          label: 'Suggested Fix for Your Submitted Code',
          source: 'submitted-code',
        };
      }
    }
  }

  return null;
}
