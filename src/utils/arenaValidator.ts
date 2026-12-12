import { DebuggingChallenge } from '../types/bugbook';

export interface ChallengeValidationResult {
  isCorrect: boolean;
  confidence: 'validated' | 'uncertain';
  statusTitle: string;
  fixedCorrectly: string[];
  stillNeedsCorrection: string[];
  explanation: string;
  referenceSolution: string;
  learningTip: string;
}

function normalizeCode(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function normalizeLooseCode(raw: string): string {
  return normalizeCode(raw)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ');
}

function matchesAnyPattern(code: string, patterns: string[]): boolean {
  return patterns.some((pattern) => {
    try {
      const regex = new RegExp(pattern, 'm');
      return regex.test(code);
    } catch {
      return false;
    }
  });
}

/**
 * Validates a user's debugging solution using safe, curated pattern checks
 * and normalized reference comparisons. Never executes arbitrary user code.
 */
export function validateChallengeSolution(
  challenge: DebuggingChallenge,
  submittedCode: string
): ChallengeValidationResult {
  const trimmed = normalizeCode(submittedCode);
  const buggyTrimmed = normalizeCode(challenge.buggyCode);

  // 1. Check if code was not modified from the buggy original
  if (normalizeLooseCode(trimmed) === normalizeLooseCode(buggyTrimmed)) {
    return {
      isCorrect: false,
      confidence: 'validated',
      statusTitle: 'Code Unchanged',
      fixedCorrectly: [],
      stillNeedsCorrection: [
        'Your submitted code matches the original buggy snippet. Edit the buggy line(s) before submitting.',
      ],
      explanation: challenge.mistakeExplanation,
      referenceSolution: challenge.referenceSolution,
      learningTip: challenge.learningTip,
    };
  }

  // 2. Check exact normalized match against referenceSolution or acceptedSolutions
  const candidateSolutions = [
    challenge.referenceSolution,
    ...(challenge.acceptedSolutions ?? []),
  ];
  const submittedLoose = normalizeLooseCode(trimmed);
  const exactSolutionMatch = candidateSolutions.some(
    (sol) => normalizeLooseCode(sol) === submittedLoose
  );

  if (exactSolutionMatch) {
    return {
      isCorrect: true,
      confidence: 'validated',
      statusTitle: 'Challenge Solved',
      fixedCorrectly: challenge.validationChecks.map((c) => c.successLabel),
      stillNeedsCorrection: [],
      explanation: challenge.mistakeExplanation,
      referenceSolution: challenge.referenceSolution,
      learningTip: challenge.learningTip,
    };
  }

  // 3. Evaluate curated challenge-specific validation checks
  const fixedCorrectly: string[] = [];
  const stillNeedsCorrection: string[] = [];

  for (const check of challenge.validationChecks) {
    const passesMustMatch =
      !check.mustMatchAny ||
      check.mustMatchAny.length === 0 ||
      matchesAnyPattern(trimmed, check.mustMatchAny);

    const failsMustNotMatch =
      Boolean(check.mustNotMatchAny && check.mustNotMatchAny.length > 0) &&
      matchesAnyPattern(trimmed, check.mustNotMatchAny!);

    if (passesMustMatch && !failsMustNotMatch) {
      fixedCorrectly.push(check.successLabel);
    } else {
      stillNeedsCorrection.push(check.missingHint);
    }
  }

  // 4. Verify core problem structure was not erased or replaced with unrelated text
  const lowerTrimmed = trimmed.toLowerCase();
  const preservedTokensCount = challenge.requiredTokens.filter((token) =>
    lowerTrimmed.includes(token.toLowerCase())
  ).length;
  const structurePreserved =
    preservedTokensCount >= Math.max(1, Math.ceil(challenge.requiredTokens.length / 2));

  if (stillNeedsCorrection.length === 0 && structurePreserved) {
    return {
      isCorrect: true,
      confidence: 'validated',
      statusTitle: 'Challenge Solved',
      fixedCorrectly,
      stillNeedsCorrection: [],
      explanation: challenge.mistakeExplanation,
      referenceSolution: challenge.referenceSolution,
      learningTip: challenge.learningTip,
    };
  }

  if (!structurePreserved) {
    return {
      isCorrect: false,
      confidence: 'uncertain',
      statusTitle: 'Could Not Confidently Validate',
      fixedCorrectly,
      stillNeedsCorrection: [
        ...stillNeedsCorrection,
        'Your submission differs significantly from the original challenge structure. Because BugBook validates solutions with curated rules without executing arbitrary code, compare your solution against the reference fix below or reset the snippet and edit only the buggy section.',
      ],
      explanation: challenge.mistakeExplanation,
      referenceSolution: challenge.referenceSolution,
      learningTip: challenge.learningTip,
    };
  }

  return {
    isCorrect: false,
    confidence: 'validated',
    statusTitle: 'Needs More Adjustments',
    fixedCorrectly,
    stillNeedsCorrection,
    explanation: challenge.mistakeExplanation,
    referenceSolution: challenge.referenceSolution,
    learningTip: challenge.learningTip,
  };
}
