import {
  ErrorCategory,
  ErrorKnowledgeItem,
  ErrorSeverity,
  LanguageSupportStatus,
  PlannedLanguage,
  ProgrammingLanguage,
} from '../types/bugbook';

export interface LanguageValidationCapabilities {
  patternDetection: boolean;
  staticCodeHeuristics: boolean;
  stackTraceLocationParsing: boolean;
  autoLanguageSuggestion: boolean;
  /** BugBook never runs arbitrary user code or invokes a real compiler locally */
  compilerVerified: false;
}

export interface LanguageExample {
  id: string;
  label: string;
  errorMessage: string;
  code: string;
  lineNumber?: string;
}

export interface LanguageTopicRule {
  topic: string;
  priority: number;
  strongKeywords: string[];
  codeOrBodyKeywords: string[];
  fallbackCategories?: string[];
}

export interface LanguageStaticCheckResult {
  errorId: string;
  scoreBoost: number;
  lineNumber?: number;
  hint: string;
  extractedSymbol?: string;
  severity?: ErrorSeverity;
}

export interface LanguageExplanationTemplate {
  summaryPrefix: string;
  fixChecklistLead: string;
}

export interface LanguageModuleDefinition {
  id: string;
  name: ProgrammingLanguage | PlannedLanguage;
  displayName: string;
  supportStatus: LanguageSupportStatus;
  shortBadge: string;
  accentColor: string;
  fileExtensions: string[];
  supportedCategories: ErrorCategory[];
  aliases: Record<string, string[]>;
  exampleErrorMessages: LanguageExample[];
  explanationTemplate: LanguageExplanationTemplate;
  validationCapabilities: LanguageValidationCapabilities;
  topicRules: LanguageTopicRule[];
  linePatterns: RegExp[];
  symbolPatterns: RegExp[];
  /** Weighted regex signals used only to suggest a language confidently from pasted code or trace */
  autoDetectSignals: { pattern: RegExp; weight: number; reason: string }[];
  disambiguateScore?: (ctx: {
    entryId: string;
    normalizedMsg: string;
    lowerMsg: string;
    code: string;
  }) => number;
  runStaticChecks?: (ctx: {
    code: string;
    normalizedMsg: string;
    lowerMsg: string;
    parsedLine?: number;
  }) => LanguageStaticCheckResult | null;
  buildTopicRecommendation?: (topicSummary: {
    topic: string;
    totalCount: number;
    unsolvedCount: number;
  }) => { message: string; actionHint: string } | null;
  errorLibraryItems: ErrorKnowledgeItem[];
}
