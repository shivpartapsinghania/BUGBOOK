import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import {
  JournalEntry,
  PracticeMode,
  PracticeQuestion,
  PracticeAttemptRecord,
  ProgrammingLanguage,
} from '../types/bugbook';
import { analyzeMistakePatterns } from './mistakePatterns';

export interface PracticeGenerationResult {
  questions: PracticeQuestion[];
  reasonSummary: string;
  matchedTopics: { language: ProgrammingLanguage; topic: string; count: number }[];
  insufficientData: boolean;
  emptyStateMessage?: string;
}

export function getAvailablePracticeTopics(): {
  language: ProgrammingLanguage;
  topic: string;
  count: number;
}[] {
  const map = new Map<
    string,
    { language: ProgrammingLanguage; topic: string; count: number }
  >();
  for (const q of PRACTICE_QUESTIONS) {
    const key = `${q.language}::${q.topic}`;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { language: q.language, topic: q.topic, count: 1 });
    }
  }
  return Array.from(map.values());
}

function prioritizeUnseen(
  list: PracticeQuestion[],
  excludeQuestionIds?: string[]
): PracticeQuestion[] {
  if (!excludeQuestionIds || excludeQuestionIds.length === 0) return list;
  const seen = new Set(excludeQuestionIds);
  const unseen = list.filter((q) => !seen.has(q.id));
  const previouslySeen = list.filter((q) => seen.has(q.id));
  return [...unseen, ...previouslySeen];
}

function difficultyRank(level: PracticeQuestion['difficulty']): number {
  return level === 'Beginner' ? 1 : level === 'Intermediate' ? 2 : 3;
}

/** Choose a target level from the learner's ten newest attempts in the active topic. */
export function getAdaptivePracticeLevel(
  history: PracticeAttemptRecord[],
  language: ProgrammingLanguage | 'All',
  topic: string
): { level: PracticeQuestion['difficulty']; accuracy: number | null; attempts: number } {
  const recent = history
    .filter((attempt) => (language === 'All' || attempt.language === language) && (topic === 'All' || attempt.topic === topic))
    .slice(0, 10);
  if (recent.length === 0) return { level: 'Beginner', accuracy: null, attempts: 0 };
  const accuracy = Math.round((recent.filter((attempt) => attempt.isCorrect).length / recent.length) * 100);
  return {
    level: accuracy >= 80 ? 'Advanced' : accuracy >= 50 ? 'Intermediate' : 'Beginner',
    accuracy,
    attempts: recent.length,
  };
}

function adaptQuestionOrder(
  questions: PracticeQuestion[],
  history: PracticeAttemptRecord[],
  language: ProgrammingLanguage | 'All',
  topic: string,
  excludeQuestionIds?: string[]
): PracticeQuestion[] {
  const unseenFirst = prioritizeUnseen(questions, excludeQuestionIds);
  const target = getAdaptivePracticeLevel(history, language, topic);
  const targetRank = difficultyRank(target.level);
  return [...unseenFirst].sort((a, b) => {
    const distance = Math.abs(difficultyRank(a.difficulty) - targetRank) - Math.abs(difficultyRank(b.difficulty) - targetRank);
    if (distance !== 0) return distance;
    return difficultyRank(a.difficulty) - difficultyRank(b.difficulty);
  });
}

/**
 * Generates practice questions based on the selected mode and user's actual
 * Learning Journal entries + Mistake Pattern Detector output.
 */
export function generatePracticeQuestions(params: {
  mode: PracticeMode;
  entries: JournalEntry[];
  selectedLanguage?: ProgrammingLanguage | 'All';
  selectedTopic?: string;
  excludeQuestionIds?: string[];
  practiceHistory?: PracticeAttemptRecord[];
}): PracticeGenerationResult {
  const {
    mode,
    entries,
    selectedLanguage = 'All',
    selectedTopic = 'All',
    excludeQuestionIds,
    practiceHistory = [],
  } = params;

  if (mode === 'recommended') {
    if (entries.length === 0) {
      return {
        questions: [],
        reasonSummary: 'No saved journal entries yet.',
        matchedTopics: [],
        insufficientData: true,
        emptyStateMessage:
          'Save or analyze a few programming errors in your Learning Journal to unlock personalized recommendations. You can still practice anytime using Topic Practice or Mixed Practice.',
      };
    }

    const patternAnalysis = analyzeMistakePatterns(entries);
    const matchedTopics: {
      language: ProgrammingLanguage;
      topic: string;
      count: number;
    }[] = [];

    const selectedQuestions: PracticeQuestion[] = [];
    const seenIds = new Set<string>();

    for (const topicSummary of patternAnalysis.topics) {
      if (topicSummary.topic === 'Uncategorized') continue;
      const bankMatches = PRACTICE_QUESTIONS.filter(
        (q) =>
          q.language === topicSummary.language && q.topic === topicSummary.topic
      );
      if (bankMatches.length > 0) {
        matchedTopics.push({
          language: topicSummary.language,
          topic: topicSummary.topic,
          count: topicSummary.totalCount,
        });
        for (const q of bankMatches) {
          if (!seenIds.has(q.id)) {
            seenIds.add(q.id);
            selectedQuestions.push(q);
          }
        }
      }
    }

    // Fallback: match by language if specific topic wasn't directly represented
    if (selectedQuestions.length === 0) {
      const recordedLanguages = Array.from(new Set(entries.map((e) => e.language)));
      for (const lang of recordedLanguages) {
        const langMatches = PRACTICE_QUESTIONS.filter((q) => q.language === lang);
        for (const q of langMatches) {
          if (!seenIds.has(q.id)) {
            seenIds.add(q.id);
            selectedQuestions.push(q);
          }
        }
      }
      if (selectedQuestions.length > 0) {
        const prioritized = adaptQuestionOrder(selectedQuestions, practiceHistory, selectedLanguage, selectedTopic, excludeQuestionIds);
        return {
          questions: prioritized.slice(0, 12),
          reasonSummary: `Recommended practice across your recorded languages: ${recordedLanguages.join(', ')}.`,
          matchedTopics: [],
          insufficientData: false,
        };
      }
    }

    if (selectedQuestions.length === 0) {
      return {
        questions: [],
        reasonSummary: 'Saved entries could not be matched to an active practice drill bank yet.',
        matchedTopics: [],
        insufficientData: true,
        emptyStateMessage:
          'Your current journal entries are categorized as Uncategorized. Try Topic Practice or Mixed Practice across all 9 supported languages.',
      };
    }

    const topSummary = matchedTopics
      .slice(0, 3)
      .map((t) => `${t.language} ${t.topic} (${t.count})`)
      .join(', ');

    const prioritized = adaptQuestionOrder(selectedQuestions, practiceHistory, selectedLanguage, selectedTopic, excludeQuestionIds);

    return {
      questions: prioritized.slice(0, 12),
      reasonSummary: `Recommended from your recorded mistakes: ${topSummary}.`,
      matchedTopics,
      insufficientData: false,
    };
  }

  if (mode === 'revision') {
    const solvedEntries = entries.filter((e) => e.status === 'Solved');
    if (solvedEntries.length === 0) {
      return {
        questions: [],
        reasonSummary: 'No solved journal entries yet.',
        matchedTopics: [],
        insufficientData: true,
        emptyStateMessage:
          'Mark at least one mistake as Solved in your Learning Journal to practice revision questions on topics you previously fixed.',
      };
    }

    const solvedAnalysis = analyzeMistakePatterns(solvedEntries);
    const matchedTopics: {
      language: ProgrammingLanguage;
      topic: string;
      count: number;
    }[] = [];
    const selectedQuestions: PracticeQuestion[] = [];
    const seenIds = new Set<string>();

    for (const topicSummary of solvedAnalysis.topics) {
      if (topicSummary.topic === 'Uncategorized') continue;
      const bankMatches = PRACTICE_QUESTIONS.filter(
        (q) =>
          q.language === topicSummary.language && q.topic === topicSummary.topic
      );
      if (bankMatches.length > 0) {
        matchedTopics.push({
          language: topicSummary.language,
          topic: topicSummary.topic,
          count: topicSummary.totalCount,
        });
        for (const q of bankMatches) {
          if (!seenIds.has(q.id)) {
            seenIds.add(q.id);
            selectedQuestions.push(q);
          }
        }
      }
    }

    if (selectedQuestions.length === 0) {
      return {
        questions: [],
        reasonSummary: 'No topic-matched solved entries yet.',
        matchedTopics: [],
        insufficientData: true,
        emptyStateMessage:
          'Your solved entries do not yet map to a specific topic bank. Use Topic Practice or Mixed Practice to review.',
      };
    }

    const topSummary = matchedTopics
      .slice(0, 3)
      .map((t) => `${t.language} ${t.topic}`)
      .join(', ');

    const prioritized = adaptQuestionOrder(selectedQuestions, practiceHistory, selectedLanguage, selectedTopic, excludeQuestionIds);

    return {
      questions: prioritized.slice(0, 10),
      reasonSummary: `Revision questions covering your solved topics: ${topSummary}.`,
      matchedTopics,
      insufficientData: false,
    };
  }

  if (mode === 'topic') {
    const filtered = PRACTICE_QUESTIONS.filter((q) => {
      if (selectedLanguage !== 'All' && q.language !== selectedLanguage) {
        return false;
      }
      if (selectedTopic !== 'All' && q.topic !== selectedTopic) {
        return false;
      }
      return true;
    });

    const prioritized = adaptQuestionOrder(filtered, practiceHistory, selectedLanguage, selectedTopic, excludeQuestionIds);

    return {
      questions: prioritized,
      reasonSummary:
        selectedTopic !== 'All'
          ? `Focused practice on ${
              selectedLanguage === 'All' ? '' : `${selectedLanguage} `
            }${selectedTopic}.`
          : `Curated practice for ${
              selectedLanguage === 'All' ? 'all 9 languages' : selectedLanguage
            }.`,
      matchedTopics: [],
      insufficientData: filtered.length === 0,
      emptyStateMessage:
        filtered.length === 0
          ? 'No questions match that language and topic combination. Try selecting "All Topics".'
          : undefined,
    };
  }

  // Mixed practice: balanced interleave across all represented languages
  const languageBuckets = new Map<ProgrammingLanguage, PracticeQuestion[]>();
  for (const q of prioritizeUnseen(PRACTICE_QUESTIONS, excludeQuestionIds)) {
    const arr = languageBuckets.get(q.language) ?? [];
    arr.push(q);
    languageBuckets.set(q.language, arr);
  }
  const buckets = Array.from(languageBuckets.values());
  const mixed: PracticeQuestion[] = [];
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen && mixed.length < 15; i++) {
    for (const bucket of buckets) {
      if (bucket[i] && mixed.length < 15) {
        mixed.push(bucket[i]);
      }
    }
  }

  return {
    questions: mixed,
    reasonSummary:
      'Mixed practice combining questions across all 9 supported programming languages.',
    matchedTopics: [],
    insufficientData: false,
  };
}

function normalizeAnswerText(raw: string): string {
  return raw
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ');
}

export interface EvaluatedPracticeAnswer {
  isCorrect: boolean;
  correctAnswerDisplay: string;
  explanation: string;
  wrongReason: string;
  relatedConcept: string;
}

/**
 * Validates and grades a user's practice answer safely without executing code.
 */
export function evaluatePracticeAnswer(
  question: PracticeQuestion,
  input: { selectedOptionIndex?: number | null; textAnswer?: string }
): EvaluatedPracticeAnswer {
  if (question.options && question.correctOptionIndex !== undefined) {
    const chosen = input.selectedOptionIndex;
    const isCorrect = chosen === question.correctOptionIndex;
    const specificWrong =
      chosen !== null &&
      chosen !== undefined &&
      !isCorrect &&
      question.optionWrongReasons?.[chosen]
        ? question.optionWrongReasons[chosen]
        : question.whyIncorrectIsWrong;

    return {
      isCorrect,
      correctAnswerDisplay: question.correctAnswerDisplay,
      explanation: question.explanation,
      wrongReason: specificWrong,
      relatedConcept: question.relatedConcept,
    };
  }

  const normalizedUser = normalizeAnswerText(input.textAnswer ?? '');
  const accepted = question.acceptedAnswers ?? [];
  const isCorrect = accepted.some((ans) => {
    const normAns = normalizeAnswerText(ans);
    if (normAns === normalizedUser) return true;
    // Also allow matching if user omitted/included trailing semicolon when code line matches
    return (
      normAns.replace(/;$/, '') === normalizedUser.replace(/;$/, '') &&
      normalizedUser.length > 0
    );
  });

  return {
    isCorrect,
    correctAnswerDisplay: question.correctAnswerDisplay,
    explanation: question.explanation,
    wrongReason: question.whyIncorrectIsWrong,
    relatedConcept: question.relatedConcept,
  };
}
