export type ProgrammingLanguage =
  | 'Java'
  | 'Python'
  | 'JavaScript'
  | 'C'
  | 'C++'
  | 'C#'
  | 'PHP'
  | 'Go'
  | 'Rust';

export type PlannedLanguage =
  | 'Kotlin'
  | 'TypeScript'
  | 'Swift'
  | 'Ruby'
  | 'SQL'
  | 'R';

export type LanguageSupportStatus = 'supported' | 'planned';

export type ErrorCategory =
  | 'Syntax Errors'
  | 'Runtime Errors'
  | 'Logical Errors'
  | 'Compilation Errors'
  | 'Type Errors';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ErrorSeverity = 'Error' | 'Fatal / Panic' | 'Warning' | 'Notice';

export type DiagnosticMethodKind =
  | 'Pattern Detected'
  | 'Static Analysis Result'
  | 'Compiler or Linter Verified'
  | 'Uncertain Diagnosis';

export type JournalStatus = 'Solved' | 'Unsolved';

export type AppPage =
  | 'dashboard'
  | 'analyzer'
  | 'library'
  | 'journal'
  | 'progress'
  | 'patterns'
  | 'practice'
  | 'mentor'
  | 'debuglab'
  | 'arena'
  | 'learn'
  | 'settings';

export interface JournalEntry {
  id: string;
  language: ProgrammingLanguage;
  title: string;
  category: string;
  errorMessage: string;
  codeSnippet: string;
  explanation: string;
  solution: string;
  personalNote: string;
  tags?: string[];
  status: JournalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ErrorKnowledgeItem {
  id: string;
  name: string;
  language: ProgrammingLanguage;
  category: ErrorCategory;
  difficulty: DifficultyLevel;
  /** Topic grouping within the language (e.g., Pointers, Borrow Checker, Arrays) */
  topic?: string;
  /** Diagnostic classification (e.g., Compile-Time Error, Runtime Exception, Borrow Checker) */
  errorType?: string;
  /** Default severity when the pattern corresponds to a compiler/runtime diagnostic */
  severity?: ErrorSeverity;
  /** Core programming concept linked to this mistake */
  relatedConcept?: string;
  shortExplanation: string;
  definition: string;
  simpleExplanation: string;
  commonCauses: string[];
  incorrectCode: string;
  correctedCode: string;
  stepByStepSolution: string[];
  preventionTips: string[];
  learningTip: string;
  relatedErrorIds: string[];
  /** Keywords/phrases used by the local rule-based matcher */
  matchPatterns: string[];
  /** Optional code regex patterns (as strings) checked safely against pasted code */
  codeHintPatterns?: string[];
  /** Higher priority wins when both a specific error and parent category match */
  specificity?: number;
  /** True when user saved this custom/analyzed error into their Error Library */
  isCustomSaved?: boolean;
  savedAt?: string;
}

export type ExplanationDepth = 'Beginner' | 'Intermediate' | 'Deep Dive';

export interface StackFrame {
  index: number;
  fileName?: string;
  lineNumber?: number;
  columnNumber?: number;
  functionName?: string;
  rawLine: string;
  isUserCode: boolean;
}

export interface StackTraceAnalysis {
  hasStackTrace: boolean;
  exceptionType?: string;
  finalErrorMessage?: string;
  frames: StackFrame[];
  primaryFrame?: StackFrame;
  executionFlowSummary: string[];
  isIncomplete: boolean;
  completenessNotes: string[];
}

export interface StructuredExplanationLevel {
  depth: ExplanationDepth;
  whatHappened: string;
  whyItHappened: string;
  conceptInvolved: string;
  howToCorrect: string;
  correctionExplanation: string;
  howToAvoid: string;
}

export interface ThreeLevelExplanation {
  beginner: StructuredExplanationLevel;
  intermediate: StructuredExplanationLevel;
  deepDive: StructuredExplanationLevel;
}

export interface SuggestedPracticeExercise {
  questionId: string;
  language: ProgrammingLanguage;
  topic: string;
  question: string;
  learningObjective: string;
}

export type AnalysisProviderMode = 'rule-based' | 'remote-ai';

export interface AnalysisProviderMetadata {
  providerId: string;
  providerLabel: string;
  mode: AnalysisProviderMode;
  isLiveAIModel: boolean;
  capabilities: {
    patternDetection: boolean;
    staticCodeAnalysis: boolean;
    stackTraceParsing: boolean;
    aiModelReasoning: boolean;
  };
  verificationNotice: string;
}

export interface AnalysisResult {
  matched: boolean;
  confidenceLabel:
    | 'Exact Pattern Match'
    | 'Language Rule Match'
    | 'Code Heuristic Match'
    | 'Unrecognized';
  diagnosticKind: DiagnosticMethodKind;
  /** Always false in the local pattern/static analyzer (no live compiler execution) */
  compilerVerified: false;
  language: ProgrammingLanguage;
  severity?: ErrorSeverity;
  lineNumber?: number;
  columnNumber?: number;
  fileName?: string;
  extractedSymbol?: string;
  suggestedLanguage?: ProgrammingLanguage;
  suggestedLanguageReason?: string;
  errorItem?: ErrorKnowledgeItem;
  detectedContextHint?: string;
  probableCause?: string;
  relatedConcepts?: string[];
  relatedErrors: ErrorKnowledgeItem[];
  uncertaintyReason?: string;
  requestedContext?: string[];
  stackTrace?: StackTraceAnalysis;
  explanationLevels?: ThreeLevelExplanation;
  suggestedPractice?: SuggestedPracticeExercise;
  providerMetadata?: AnalysisProviderMetadata;
  missingContextNotice?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonItem {
  id: string;
  title: string;
  category:
    | 'Java Fundamentals'
    | 'Python Fundamentals'
    | 'JavaScript Fundamentals'
    | 'Understanding Programming Errors'
    | 'Debugging Fundamentals';
  difficulty: DifficultyLevel;
  readingTimeMinutes: number;
  shortDescription: string;
  sections: {
    heading: string;
    body: string;
    codeExample?: string;
    codeLanguage?: string;
  }[];
  keyTakeaways: string[];
  quiz?: QuizQuestion[];
}

export interface CompletedQuizRecord {
  score: number;
  total: number;
  completedAt?: string;
}

export type ThemePreference = 'dark' | 'light' | 'system';
export type ReducedMotionPreference = 'auto' | 'reduce' | 'standard';
export type RevisionCadence = 'intensive' | 'balanced' | 'relaxed';

export interface AppSettings {
  theme: ThemePreference;
  defaultLanguage: ProgrammingLanguage;
  userName: string;
  selectedLanguages?: ProgrammingLanguage[];
  showIntroOnStartup?: boolean;
  reducedMotion?: ReducedMotionPreference;
  revisionCadence?: RevisionCadence;
}

export interface LearningGoal {
  id: string;
  title: string;
  language: ProgrammingLanguage | 'All';
  targetTopic?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export type RevisionOutcome = 'needs-review' | 'improved' | 'understood';
export type RevisionStatus = 'Due' | 'Scheduled' | 'Understood';

export interface RevisionAttempt {
  attemptedAt: string;
  outcome: RevisionOutcome;
  note?: string;
}

export interface RevisionItem {
  id: string;
  sourceType: 'analyzer' | 'journal' | 'library' | 'practice' | 'arena';
  sourceId?: string;
  language: ProgrammingLanguage;
  title: string;
  topic: string;
  errorCategory: string;
  codeSnippet: string;
  explanation: string;
  solution: string;
  status: RevisionStatus;
  intervalDays: number;
  repetitionCount: number;
  understandingHistory: RevisionAttempt[];
  nextReviewAt: string;
  lastReviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LearningMemoryEvent {
  id: string;
  type:
    | 'analyzed'
    | 'journal-saved'
    | 'practice'
    | 'arena'
    | 'revision'
    | 'goal'
    | 'path-step';
  language: ProgrammingLanguage | 'General';
  topic: string;
  title: string;
  outcome?:
    | 'matched'
    | 'uncertain'
    | 'correct'
    | 'incorrect'
    | 'understood'
    | 'needs-review'
    | 'completed';
  timestamp: string;
}

export interface LearningMemoryState {
  schemaVersion: 1;
  goals: LearningGoal[];
  revisionItems: RevisionItem[];
  activityLog: LearningMemoryEvent[];
  studiedTopics: string[];
  completedTopics: string[];
  completedPathSteps: string[];
}

export interface LearningPathStep {
  id: string;
  stage: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  conceptSummary: string;
  codeExample: string;
  commonMistake: string;
  practiceTopic?: string;
  relatedErrorId?: string;
  checkpointPrompt: string;
}

export interface LearningPath {
  id: string;
  language: ProgrammingLanguage;
  title: string;
  subtitle: string;
  steps: LearningPathStep[];
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetPage?: AppPage;
}

export type PracticeQuestionFormat =
  | 'find-error'
  | 'predict-output'
  | 'choose-correct'
  | 'fill-missing'
  | 'correct-mistake';

export type PracticeMode =
  | 'recommended'
  | 'topic'
  | 'mixed'
  | 'revision';

export interface PracticeQuestion {
  id: string;
  language: ProgrammingLanguage;
  topic: string;
  difficulty: DifficultyLevel;
  format: PracticeQuestionFormat;
  question: string;
  codeSnippet?: string;
  /** Multiple choice options (used for find-error, predict-output, choose-correct) */
  options?: string[];
  correctOptionIndex?: number;
  /** Text-input answers (used for fill-missing, correct-mistake) */
  acceptedAnswers?: string[];
  correctAnswerDisplay: string;
  inputPlaceholder?: string;
  explanation: string;
  whyIncorrectIsWrong: string;
  optionWrongReasons?: string[];
  relatedConcept: string;
  learningObjective?: string;
}

export interface PracticeAttemptRecord {
  id: string;
  sessionId: string;
  questionId: string;
  language: ProgrammingLanguage;
  topic: string;
  mode: PracticeMode;
  isCorrect: boolean;
  attemptedAt: string;
}

export interface PracticeTopicStat {
  language: ProgrammingLanguage;
  topic: string;
  attempted: number;
  correct: number;
  accuracyPercent: number;
}

export interface PracticeSummaryStats {
  totalAttempted: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number;
  topicStats: PracticeTopicStat[];
}

export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ChallengeValidationCheck {
  id: string;
  successLabel: string;
  missingHint: string;
  mustMatchAny?: string[];
  mustNotMatchAny?: string[];
}

export interface DebuggingChallenge {
  id: string;
  title: string;
  language: ProgrammingLanguage;
  topic: string;
  difficulty: ChallengeDifficulty;
  description: string;
  buggyCode: string;
  expectedBehavior: string;
  referenceSolution: string;
  acceptedSolutions?: string[];
  validationChecks: ChallengeValidationCheck[];
  requiredTokens: string[];
  hints: [string, string, string];
  mistakeExplanation: string;
  learningTip: string;
}

export interface ArenaAttemptRecord {
  id: string;
  challengeId: string;
  language: ProgrammingLanguage;
  topic: string;
  difficulty: ChallengeDifficulty;
  solved: boolean;
  hintsUsed: number;
  submittedCode: string;
  attemptedAt: string;
}

export interface ArenaTopicStat {
  language: ProgrammingLanguage;
  topic: string;
  attempted: number;
  solved: number;
  successRatePercent: number;
  hintsUsed: number;
}

export interface ArenaSummaryStats {
  totalAttempts: number;
  uniqueChallengesAttempted: number;
  challengesCompleted: number;
  completedChallengeIds: string[];
  successRatePercent: number;
  totalHintsUsed: number;
  topicStats: ArenaTopicStat[];
}

export interface DebuggingNote {
  id: string;
  title: string;
  language: ProgrammingLanguage;
  tips: string;
  codeSnippet: string;
  linkedJournalEntryId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileTopicInsight {
  language: ProgrammingLanguage;
  topic: string;
  metricLabel: string;
  reason: string;
}

export interface ProfileMilestone {
  id: string;
  title: string;
  detail: string;
  timestamp?: string;
}

export interface LearningProfileSummary {
  selectedLanguages: ProgrammingLanguage[];
  mostPracticedLanguage: string;
  strongestTopics: ProfileTopicInsight[];
  topicsNeedingPractice: ProfileTopicInsight[];
  totalActivity: {
    totalActions: number;
    journalErrors: number;
    practiceAttempts: number;
    arenaAttempts: number;
    notesCount: number;
  };
  recentMilestones: ProfileMilestone[];
}

export interface WeeklyLearningReport {
  weekKey: string;
  weekLabel: string;
  startDateIso: string;
  endDateIso: string;
  isCurrentWeek: boolean;
  errorsRecorded: number;
  errorsSolved: number;
  practiceAttempted: number;
  practiceCorrect: number;
  practiceAccuracyPercent: number | null;
  challengesCompleted: number;
  mostActiveLanguage: string;
  topicsPracticed: string[];
  suggestedNextGoals: string[];
}

