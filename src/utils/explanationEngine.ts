import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import {
  ErrorKnowledgeItem,
  ProgrammingLanguage,
  StackTraceAnalysis,
  SuggestedPracticeExercise,
  ThreeLevelExplanation,
} from '../types/bugbook';

function formatLocationPhrase(params: {
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  extractedSymbol?: string;
}): string {
  const parts: string[] = [];
  if (params.extractedSymbol) {
    parts.push(`around \`${params.extractedSymbol}\``);
  }
  if (params.fileName && params.lineNumber) {
    parts.push(
      `at ${params.fileName} line ${params.lineNumber}${
        params.columnNumber ? ` (column ${params.columnNumber})` : ''
      }`
    );
  } else if (params.lineNumber) {
    parts.push(`at line ${params.lineNumber}`);
  } else if (params.fileName) {
    parts.push(`in ${params.fileName}`);
  }
  return parts.length > 0 ? ` ${parts.join(' ')}` : '';
}

function buildMechanicsSummary(item: ErrorKnowledgeItem): string {
  const cat = item.category;
  const lang = item.language;

  if (cat === 'Compilation Errors' || cat === 'Syntax Errors') {
    return `During ${lang}'s compilation/parsing phase, the compiler or parser enforces grammar, symbol resolution, or type rules statically before generating or executing code.`;
  }
  if (cat === 'Type Errors') {
    return `${lang}'s type system rejected an incompatible value or operation because the runtime/compile-time type contract of the operator, variable, or signature was violated.`;
  }
  if (cat === 'Logical Errors') {
    return `${lang} parsed and executed the instructions without crashing, so the defect comes from how control flow, state, or operators behave relative to your intended logic.`;
  }
  return `During ${lang} execution, the runtime detected an invalid state or operation along the active call stack and halted normal execution with a diagnostic or exception.`;
}

/**
 * Generates factually consistent explanations across Beginner, Intermediate, and Deep Dive levels
 * using the matched knowledge rule, static findings, and parsed stack trace evidence.
 */
export function buildThreeLevelExplanation(params: {
  item: ErrorKnowledgeItem;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  extractedSymbol?: string;
  detectedContextHint?: string;
  stackTrace?: StackTraceAnalysis;
  hasUserCode: boolean;
  hasErrorMessage: boolean;
}): ThreeLevelExplanation {
  const {
    item,
    fileName,
    lineNumber,
    columnNumber,
    extractedSymbol,
    detectedContextHint,
    stackTrace,
    hasUserCode,
    hasErrorMessage,
  } = params;

  const locPhrase = formatLocationPhrase({
    fileName,
    lineNumber,
    columnNumber,
    extractedSymbol,
  });

  const concept = item.relatedConcept ?? item.topic ?? item.category;
  const primaryCause = item.commonCauses[0] ?? item.shortExplanation;
  const secondaryCauses = item.commonCauses.slice(1).join(' ');
  const fixSteps = item.stepByStepSolution.join(' ');
  const preventionCombined =
    item.preventionTips.length > 0
      ? item.preventionTips.join(' ')
      : item.learningTip;

  const missingCodeNote = !hasUserCode
    ? ' (Note: no source code snippet was pasted, so this fix uses the standard reference example.)'
    : '';
  const missingErrNote = !hasErrorMessage
    ? ' (Note: detected from source code heuristics without a pasted compiler/runtime message.)'
    : '';

  const stackHint =
    stackTrace?.primaryFrame?.functionName
      ? ` The failure occurred inside \`${stackTrace.primaryFrame.functionName}\`${
          stackTrace.primaryFrame.lineNumber
            ? ` at line ${stackTrace.primaryFrame.lineNumber}`
            : ''
        }.`
      : '';

  const correctionWhy = `The corrected example resolves this ${item.language} ${item.category
    .toLowerCase()
    .replace(/s$/, '')} by addressing the root condition (${primaryCause.replace(
    /\.$/,
    ''
  )}) and applying ${concept.toLowerCase()} safely—so ${item.language} receives valid state/syntax instead of failing.`;

  return {
    beginner: {
      depth: 'Beginner',
      whatHappened: `${item.shortExplanation}${locPhrase ? ` (seen${locPhrase})` : ''}.${missingErrNote}`,
      whyItHappened: `${item.simpleExplanation}${stackHint}`,
      conceptInvolved: `${concept} (${item.language} · ${item.category})`,
      howToCorrect: `${fixSteps}${missingCodeNote}`,
      correctionExplanation: `${correctionWhy} ${item.learningTip}`,
      howToAvoid: preventionCombined,
    },
    intermediate: {
      depth: 'Intermediate',
      whatHappened: `${item.language} ${
        item.errorType ?? item.category
      }: "${item.name}"${locPhrase}.${detectedContextHint ? ` ${detectedContextHint}` : ''}`,
      whyItHappened: `${primaryCause}${secondaryCauses ? ` Other frequent triggers: ${secondaryCauses}` : ''}${stackHint}`,
      conceptInvolved: `${concept}${item.topic ? ` · Topic: ${item.topic}` : ''}`,
      howToCorrect: `${item.stepByStepSolution
        .map((s, idx) => `${idx + 1}) ${s}`)
        .join(' ')}${missingCodeNote}`,
      correctionExplanation: correctionWhy,
      howToAvoid: `${preventionCombined} Key habit: ${item.learningTip}`,
    },
    deepDive: {
      depth: 'Deep Dive',
      whatHappened: `${item.definition}${locPhrase ? ` Triggered${locPhrase}.` : ''}`,
      whyItHappened: `${buildMechanicsSummary(item)} Root causes in practice: ${item.commonCauses.join(
        '; '
      )}.${
        stackTrace?.frames.length
          ? ` Call stack depth analyzed: ${stackTrace.frames.length} frame${
              stackTrace.frames.length === 1 ? '' : 's'
            }.`
          : ''
      }`,
      conceptInvolved: `${concept} · Diagnostic Type: ${item.errorType ?? item.category}`,
      howToCorrect: `${item.stepByStepSolution
        .map((s, idx) => `${idx + 1}. ${s}`)
        .join(' ')}${missingCodeNote}`,
      correctionExplanation: `${correctionWhy} Mechanics note: ${item.definition}`,
      howToAvoid: `${preventionCombined} Engineering takeaway: ${item.learningTip}`,
    },
  };
}

/**
 * Selects a relevant curated practice exercise matching the diagnosed language & topic/concept.
 */
export function findSuggestedPracticeExercise(
  errorItem: ErrorKnowledgeItem,
  language: ProgrammingLanguage
): SuggestedPracticeExercise | undefined {
  const langQuestions = PRACTICE_QUESTIONS.filter((q) => q.language === language);
  if (langQuestions.length === 0) return undefined;

  const needleTokens = [
    errorItem.topic ?? '',
    errorItem.relatedConcept ?? '',
    errorItem.name,
    errorItem.category,
  ]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9#+]+/)
    .filter((t) => t.length >= 3);

  let best = langQuestions[0];
  let bestScore = -1;

  for (const q of langQuestions) {
    const haystack = `${q.topic} ${q.relatedConcept} ${q.question} ${q.explanation}`.toLowerCase();
    let score = 0;
    if (errorItem.topic && q.topic.toLowerCase() === errorItem.topic.toLowerCase()) {
      score += 20;
    }
    for (const token of needleTokens) {
      if (haystack.includes(token)) {
        score += 3;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = q;
    }
  }

  return {
    questionId: best.id,
    language: best.language,
    topic: best.topic,
    question: best.question,
    learningObjective:
      best.learningObjective ??
      `Practice recognizing and fixing ${best.topic.toLowerCase()} mistakes related to ${best.relatedConcept}.`,
  };
}
