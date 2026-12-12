import { ERROR_LIBRARY } from '../data/errorLibrary';
import {
  getLanguageDefinition,
  inferLanguageFromInput,
  isSupportedLanguage as registryIsSupportedLanguage,
  SUPPORTED_LANGUAGES,
} from '../languages/registry';
import { LanguageModuleDefinition } from '../languages/types';
import {
  AnalysisProviderMetadata,
  AnalysisResult,
  DiagnosticMethodKind,
  ErrorKnowledgeItem,
  ErrorSeverity,
  ProgrammingLanguage,
} from '../types/bugbook';
import {
  buildThreeLevelExplanation,
  findSuggestedPracticeExercise,
} from './explanationEngine';
import { parseStackTrace } from './stackTraceParser';

const LOCAL_RULE_PROVIDER_META: AnalysisProviderMetadata = {
  providerId: 'bugbook-local-rules',
  providerLabel: 'Local Rule-Based & Static Analyzer',
  mode: 'rule-based',
  isLiveAIModel: false,
  capabilities: {
    patternDetection: true,
    staticCodeAnalysis: true,
    stackTraceParsing: true,
    aiModelReasoning: false,
  },
  verificationNotice:
    'Rule-based pattern detection, static code inspection, and stack trace parsing are running locally. No live AI model (such as Gemini) or external compiler is connected.',
};

const MAX_ANALYZE_CHARS = 15000;

interface MatchCandidate {
  item: ErrorKnowledgeItem;
  score: number;
  method: 'Exact Pattern Match' | 'Language Rule Match' | 'Code Heuristic Match';
  diagnosticKind: DiagnosticMethodKind;
  hint?: string;
  detectedLine?: number;
  extractedSymbol?: string;
  severity?: ErrorSeverity;
}

export function normalizeErrorMessage(raw: string): string {
  return raw
    .slice(0, MAX_ANALYZE_CHARS)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function isSupportedLanguage(lang: unknown): lang is ProgrammingLanguage {
  return registryIsSupportedLanguage(lang);
}

function matchesPattern(
  pattern: string,
  normalizedMsg: string,
  lowerMsg: string
): 'regex' | 'substring' | null {
  if (!normalizedMsg) return null;
  if (pattern.includes('.*') || pattern.includes('\\')) {
    try {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(normalizedMsg)) {
        return 'regex';
      }
    } catch {
      // Ignore invalid regex pattern safely
    }
    return null;
  }
  const pLower = pattern.toLowerCase();
  if (lowerMsg.includes(pLower)) {
    return 'substring';
  }
  return null;
}

/**
 * Safe, deterministic, registry-driven local error analysis engine.
 * Never executes arbitrary user-provided code and never fabricates compiler verification,
 * line numbers, or root causes when signals are absent.
 */
export function analyzeErrorInput(params: {
  language: ProgrammingLanguage;
  code: string;
  errorMessage: string;
  lineNumber?: string;
}): AnalysisResult {
  const language: ProgrammingLanguage = isSupportedLanguage(params.language)
    ? params.language
    : 'Python';

  const langModule = getLanguageDefinition(language) ?? SUPPORTED_LANGUAGES[0];
  const normalizedMsg = normalizeErrorMessage(params.errorMessage || '');
  const trimmedCode = (params.code || '').slice(0, MAX_ANALYZE_CHARS).trim();
  const lowerMsg = normalizedMsg.toLowerCase();

  const stackTrace = parseStackTrace(normalizedMsg, language);
  const location = extractLocationFromMessage(normalizedMsg, langModule);
  const resolvedFileName = stackTrace.primaryFrame?.fileName ?? location.fileName;
  const resolvedColumn =
    stackTrace.primaryFrame?.columnNumber ?? location.columnNumber;
  const parsedLine =
    params.lineNumber && /^\d+$/.test(params.lineNumber.trim())
      ? Number(params.lineNumber.trim())
      : stackTrace.primaryFrame?.lineNumber ?? location.lineNumber;

  const extractedSymbol = extractSymbolFromMessage(normalizedMsg, langModule);
  const languageEntries = langModule.errorLibraryItems;

  if (!normalizedMsg && !trimmedCode) {
    return {
      matched: false,
      confidenceLabel: 'Unrecognized',
      diagnosticKind: 'Uncertain Diagnosis',
      compilerVerified: false,
      language,
      uncertaintyReason:
        'No code snippet or error message was provided to inspect.',
      requestedContext: [
        'Paste the exact compiler, interpreter, or runtime error message.',
        'Include the surrounding lines of source code where the issue occurs.',
      ],
      relatedErrors: languageEntries.slice(0, 4),
      stackTrace,
      providerMetadata: LOCAL_RULE_PROVIDER_META,
    };
  }

  const staticCheck = langModule.runStaticChecks
    ? langModule.runStaticChecks({
        code: trimmedCode,
        normalizedMsg,
        lowerMsg,
        parsedLine,
      })
    : null;

  const candidates: MatchCandidate[] = [];

  for (const entry of languageEntries) {
    let score = 0;
    let method: MatchCandidate['method'] = 'Language Rule Match';
    let diagnosticKind: DiagnosticMethodKind = 'Pattern Detected';
    let hint: string | undefined;
    let detectedLine: number | undefined;
    let staticSymbol: string | undefined;
    let staticSeverity: ErrorSeverity | undefined;
    const specificityBoost = entry.specificity ?? 10;

    // 1. Exact error name match in message
    if (lowerMsg && lowerMsg.includes(entry.name.toLowerCase())) {
      score += 100 + specificityBoost;
      method = 'Exact Pattern Match';
      diagnosticKind = 'Pattern Detected';
    }

    // 2. Pattern rules against normalized message
    let patternMatched = false;
    for (const pattern of entry.matchPatterns) {
      const kind = matchesPattern(pattern, normalizedMsg, lowerMsg);
      if (kind === 'regex') {
        score += 75 + specificityBoost;
        patternMatched = true;
        method = 'Exact Pattern Match';
        diagnosticKind = 'Pattern Detected';
      } else if (kind === 'substring') {
        score += 70 + specificityBoost;
        patternMatched = true;
        if (pattern.trim().length >= 8) {
          method = 'Exact Pattern Match';
        }
        diagnosticKind = 'Pattern Detected';
      }
    }

    // 2b. Partial / incomplete error prefix support from language module aliases
    if (!patternMatched && lowerMsg.length >= 4) {
      const aliases = langModule.aliases[entry.id];
      if (aliases && aliases.some((alias) => lowerMsg.includes(alias))) {
        score += 60 + specificityBoost;
        patternMatched = true;
        method = 'Language Rule Match';
        diagnosticKind = 'Pattern Detected';
      }
    }

    // 3. Language-module specific disambiguation
    if (langModule.disambiguateScore) {
      score += langModule.disambiguateScore({
        entryId: entry.id,
        normalizedMsg,
        lowerMsg,
        code: trimmedCode,
      });
    }

    // 3b. Language-module static heuristic finding
    if (staticCheck && staticCheck.errorId === entry.id) {
      score += staticCheck.scoreBoost;
      if (!patternMatched) {
        method = 'Code Heuristic Match';
        diagnosticKind = 'Static Analysis Result';
      }
      hint = staticCheck.hint;
      detectedLine = staticCheck.lineNumber;
      staticSymbol = staticCheck.extractedSymbol;
      staticSeverity = staticCheck.severity;
    }

    // 4. Static code hint patterns (read-only regex, never executed)
    if (trimmedCode && entry.codeHintPatterns) {
      const lines = trimmedCode.split('\n');
      const targetSegments =
        parsedLine && parsedLine > 0 && parsedLine <= lines.length
          ? [lines[parsedLine - 1], trimmedCode]
          : [trimmedCode];

      for (const codePattern of entry.codeHintPatterns) {
        try {
          const regex = new RegExp(codePattern, 'm');
          if (targetSegments.some((segment) => regex.test(segment))) {
            score += 42;
            if (!patternMatched) {
              method = 'Code Heuristic Match';
              diagnosticKind = 'Static Analysis Result';
            }
            if (!hint) {
              hint = `Static code check flagged a structure matching "${entry.name}"${
                parsedLine ? ` near line ${parsedLine}` : ''
              }.`;
            }
          }
        } catch {
          // Ignore safely
        }
      }
    }

    if (score > 0) {
      candidates.push({
        item: entry,
        score,
        method,
        diagnosticKind,
        hint,
        detectedLine,
        extractedSymbol: staticSymbol,
        severity: staticSeverity,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  const best = candidates[0];
  if (!best || best.score < 42) {
    // Check if the error clearly matches another supported language
    const crossLangCandidates = ERROR_LIBRARY.filter((entry) => entry.language !== language)
      .map((entry) => {
        const entryModule = getLanguageDefinition(entry.language);
        let crossScore = 0;
        if (lowerMsg && lowerMsg.includes(entry.name.toLowerCase())) {
          crossScore += 100 + (entry.specificity ?? 10);
        }
        for (const p of entry.matchPatterns) {
          const kind = matchesPattern(p, normalizedMsg, lowerMsg);
          if (kind === 'regex') {
            crossScore += 75 + (entry.specificity ?? 10);
          } else if (kind === 'substring') {
            crossScore += 70 + (entry.specificity ?? 10);
          }
        }
        if (crossScore === 0 && lowerMsg.length >= 4 && entryModule) {
          const aliases = entryModule.aliases[entry.id];
          if (aliases && aliases.some((alias) => lowerMsg.includes(alias))) {
            crossScore += 70;
          }
        }
        return { entry, crossScore };
      })
      .filter((c) => c.crossScore >= 70)
      .sort((a, b) => b.crossScore - a.crossScore);

    const crossMatch = crossLangCandidates[0]?.entry;
    const autoSignal = !crossMatch
      ? inferLanguageFromInput({
          errorMessage: normalizedMsg,
          code: trimmedCode,
          currentLanguage: language,
        })
      : null;

    const suggestedLanguage = crossMatch?.language ?? autoSignal?.language;
    const suggestedLanguageReason = crossMatch
      ? `The error message matches ${crossMatch.language} "${crossMatch.name}" rather than ${language}.`
      : autoSignal?.reason;

    const uncertaintyReason = crossMatch
      ? `No ${language} rule matched cleanly because this output looks like a ${crossMatch.language} diagnostic.`
      : normalizedMsg
        ? `The pasted ${language} message or code did not match any known pattern with sufficient certainty.`
        : `No syntax or static code error pattern was detected in your ${language} snippet alone.`;

    return {
      matched: false,
      confidenceLabel: 'Unrecognized',
      diagnosticKind: 'Uncertain Diagnosis',
      compilerVerified: false,
      language,
      lineNumber: parsedLine,
      columnNumber: resolvedColumn,
      fileName: resolvedFileName,
      extractedSymbol,
      suggestedLanguage,
      suggestedLanguageReason,
      detectedContextHint: suggestedLanguageReason,
      uncertaintyReason,
      requestedContext: [
        `Confirm that "${language}" is the intended language (or switch if this came from another language).`,
        'Paste the complete verbatim compiler/interpreter error output including file and line details.',
        'Include 5–15 lines of code around the failing statement so variable declarations and imports are visible.',
      ],
      relatedErrors: languageEntries.slice(0, 4),
      stackTrace,
      providerMetadata: LOCAL_RULE_PROVIDER_META,
      missingContextNotice: !trimmedCode
        ? 'No source code snippet was included, limiting static inspection.'
        : !normalizedMsg
          ? 'No compiler or runtime error message was provided.'
          : undefined,
    };
  }

  const finalSymbol = extractedSymbol ?? best.extractedSymbol;
  const finalLine = parsedLine ?? best.detectedLine;
  const finalSeverity = best.severity ?? best.item.severity;

  let contextHint = best.hint;
  if (!contextHint && finalSymbol) {
    contextHint = `Detected identifier "${finalSymbol}" in your ${language} diagnostic${
      finalLine ? ` at line ${finalLine}` : ''
    }.`;
  } else if (!contextHint && finalLine) {
    contextHint = `Diagnostic trace points to ${
      resolvedFileName ? `${resolvedFileName} ` : ''
    }line ${finalLine}${resolvedColumn ? `, column ${resolvedColumn}` : ''}.`;
  }

  const relatedErrors = best.item.relatedErrorIds
    .map((id) => ERROR_LIBRARY.find((e) => e.id === id))
    .filter((e): e is ErrorKnowledgeItem => Boolean(e));

  const probableCause =
    contextHint ?? best.item.commonCauses[0] ?? best.item.shortExplanation;

  const relatedConcepts = Array.from(
    new Set([
      ...(best.item.relatedConcept ? [best.item.relatedConcept] : []),
      ...(best.item.topic ? [best.item.topic] : []),
      best.item.category,
      ...relatedErrors.map((e) => e.name),
    ])
  ).slice(0, 5);

  const missingContextNotes: string[] = [];
  if (!trimmedCode) {
    missingContextNotes.push(
      'Only the error text was provided (no source code pasted), so the fix uses a reference example rather than your exact lines.'
    );
  }
  if (!normalizedMsg) {
    missingContextNotes.push(
      'Detected from static code heuristics alone because no compiler or runtime message was provided.'
    );
  }
  if (stackTrace.hasStackTrace && stackTrace.isIncomplete && stackTrace.completenessNotes.length > 0) {
    missingContextNotes.push(stackTrace.completenessNotes[0]);
  }

  const explanationLevels = buildThreeLevelExplanation({
    item: best.item,
    fileName: resolvedFileName,
    lineNumber: finalLine,
    columnNumber: resolvedColumn,
    extractedSymbol: finalSymbol,
    detectedContextHint: contextHint,
    stackTrace,
    hasUserCode: Boolean(trimmedCode),
    hasErrorMessage: Boolean(normalizedMsg),
  });

  const suggestedPractice = findSuggestedPracticeExercise(best.item, language);

  return {
    matched: true,
    confidenceLabel: best.method,
    diagnosticKind: best.diagnosticKind,
    compilerVerified: false,
    severity: finalSeverity,
    language,
    lineNumber: finalLine,
    columnNumber: resolvedColumn,
    fileName: resolvedFileName,
    extractedSymbol: finalSymbol,
    errorItem: best.item,
    detectedContextHint: contextHint,
    probableCause,
    relatedConcepts,
    relatedErrors,
    stackTrace,
    explanationLevels,
    suggestedPractice,
    providerMetadata: LOCAL_RULE_PROVIDER_META,
    missingContextNotice:
      missingContextNotes.length > 0 ? missingContextNotes.join(' ') : undefined,
  };
}

function extractLocationFromMessage(
  message: string,
  langModule: LanguageModuleDefinition
): { lineNumber?: number; columnNumber?: number; fileName?: string } {
  if (!message) return {};

  let lineNumber: number | undefined;
  let columnNumber: number | undefined;
  let fileName: string | undefined;

  const fileMatch = message.match(
    /(?:File\s+"([^"]+)"|([A-Za-z0-9_./\\-]+\.(?:java|py|jsx?|cpp|cc|cxx|hpp|h|c|cs|php|go|rs)))/i
  );
  if (fileMatch) {
    fileName = (fileMatch[1] || fileMatch[2])?.split(/[\\/]/).pop();
  }

  const lineColMatch = message.match(
    /(?:\.(?:java|py|jsx?|cpp|cc|cxx|hpp|h|c|cs|php|go|rs)|line)\s*(?:\(|:|\s+)\s*(\d+)(?::(\d+)|,\s*(\d+))?/i
  );
  if (lineColMatch && lineColMatch[1]) {
    const ln = Number(lineColMatch[1]);
    if (Number.isFinite(ln) && ln > 0 && ln < 100000) {
      lineNumber = ln;
    }
    const colRaw = lineColMatch[2] || lineColMatch[3];
    if (colRaw) {
      const col = Number(colRaw);
      if (Number.isFinite(col) && col > 0 && col < 10000) {
        columnNumber = col;
      }
    }
  }

  if (!lineNumber) {
    for (const regex of langModule.linePatterns) {
      const match = message.match(regex);
      if (match && match[1]) {
        const parsed = Number(match[1]);
        if (Number.isFinite(parsed) && parsed > 0 && parsed < 100000) {
          lineNumber = parsed;
          break;
        }
      }
    }
  }

  if (!lineNumber) {
    const genericCol = message.match(/:(\d+):(\d+)/);
    if (genericCol && genericCol[1]) {
      const parsed = Number(genericCol[1]);
      if (Number.isFinite(parsed) && parsed > 0 && parsed < 100000) {
        lineNumber = parsed;
      }
      if (!columnNumber && genericCol[2]) {
        const col = Number(genericCol[2]);
        if (Number.isFinite(col) && col > 0 && col < 10000) {
          columnNumber = col;
        }
      }
    }
  }

  return { lineNumber, columnNumber, fileName };
}

function extractSymbolFromMessage(
  message: string,
  langModule: LanguageModuleDefinition
): string | undefined {
  if (!message) return undefined;

  for (const regex of langModule.symbolPatterns) {
    const match = message.match(regex);
    if (match && match[1]) {
      return match[1].trim().slice(0, 50);
    }
  }

  const genericPatterns = [
    /name\s+['"]([^'"]+)['"]\s+is not defined/i,
    /ReferenceError:\s*([A-Za-z_$][\w$]*)\s+is not defined/i,
    /symbol:\s*(?:variable|method|class)\s+([^\s\n]+)/i,
    /KeyError:\s*['"]([^'"]+)['"]/i,
    /No module named\s+['"]([^'"]+)['"]/i,
  ];
  for (const regex of genericPatterns) {
    const match = message.match(regex);
    if (match && match[1]) {
      return match[1].trim().slice(0, 50);
    }
  }
  return undefined;
}
