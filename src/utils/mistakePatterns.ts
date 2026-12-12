import { getLanguageDefinition } from '../languages/registry';
import { LanguageTopicRule } from '../languages/types';
import { JournalEntry, ProgrammingLanguage } from '../types/bugbook';

export type TopicTrend = 'Improving' | 'Needs Focus' | 'Steady';

export interface TopicPatternSummary {
  id: string;
  language: ProgrammingLanguage;
  topic: string;
  totalCount: number;
  solvedCount: number;
  unsolvedCount: number;
  trend: TopicTrend;
  latestDate: string;
  entries: JournalEntry[];
}

export interface RepeatedMistakeItem {
  key: string;
  title: string;
  language: ProgrammingLanguage;
  category: string;
  count: number;
  unsolvedCount: number;
  lastSeenAt: string;
  latestEntry: JournalEntry;
}

export interface LearningRecommendation {
  id: string;
  language?: ProgrammingLanguage;
  topic: string;
  message: string;
  actionHint: string;
  relatedCount: number;
}

export interface MistakePatternAnalysis {
  totalAnalyzed: number;
  uniquePatternCount: number;
  totalSolved: number;
  totalUnsolved: number;
  topics: TopicPatternSummary[];
  topTopics: TopicPatternSummary[];
  mostRepeatedCategory: { category: string; count: number } | null;
  topLanguage: { language: ProgrammingLanguage; count: number } | null;
  repeatedMistakes: RepeatedMistakeItem[];
  recommendations: LearningRecommendation[];
}

function getRulesForLanguage(language: ProgrammingLanguage): LanguageTopicRule[] {
  return getLanguageDefinition(language)?.topicRules ?? [];
}

/**
 * Classifies a single journal entry into a language-specific topic using deterministic rules.
 * Returns "Uncategorized" when insufficient signal exists.
 */
export function classifyEntryTopic(entry: JournalEntry): string {
  const rules = getRulesForLanguage(entry.language);
  const primaryText = `${entry.title}\n${entry.errorMessage}`.toLowerCase();
  const secondaryText = `${entry.explanation}\n${entry.solution}\n${entry.personalNote}\n${entry.codeSnippet}`.toLowerCase();

  let bestTopic: string | null = null;
  let bestScore = 0;

  for (const rule of rules) {
    let score = 0;

    for (const kw of rule.strongKeywords) {
      if (kw.includes('.*')) {
        try {
          if (new RegExp(kw, 'i').test(primaryText)) {
            score += 40 + rule.priority;
          } else if (new RegExp(kw, 'i').test(secondaryText)) {
            score += 20 + rule.priority;
          }
        } catch {
          // ignore
        }
      } else if (primaryText.includes(kw)) {
        score += 40 + rule.priority;
      } else if (secondaryText.includes(kw)) {
        score += 18 + rule.priority;
      }
    }

    for (const kw of rule.codeOrBodyKeywords) {
      if (primaryText.includes(kw)) {
        score += 14;
      } else if (secondaryText.includes(kw)) {
        score += 10;
      }
    }

    if (
      score === 0 &&
      rule.fallbackCategories &&
      rule.fallbackCategories.includes(entry.category)
    ) {
      // Only use category fallback if there is some meaningful description/message
      if (entry.errorMessage.trim().length > 0 || entry.explanation.trim().length > 0) {
        score += 12;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestTopic = rule.topic;
    }
  }

  // Require a minimum signal threshold so sparse/ambiguous records land in Uncategorized
  if (!bestTopic || bestScore < 12) {
    return 'Uncategorized';
  }

  return bestTopic;
}

function normalizeMistakeSignature(entry: JournalEntry): string {
  // Remove variable/identifier specifics in parentheses or line numbers to group genuinely identical error types
  // while keeping distinct error messages separate
  const baseTitle = entry.title
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (baseTitle.length >= 4) {
    return `${entry.language}::${baseTitle}`;
  }

  const msgFirstLine = entry.errorMessage
    .split('\n')[0]
    ?.toLowerCase()
    .replace(/line \d+/g, '')
    .replace(/['"][^'"]*['"]/g, '')
    .trim();

  return `${entry.language}::${msgFirstLine || entry.id}`;
}

export function analyzeMistakePatterns(
  entries: JournalEntry[]
): MistakePatternAnalysis {
  if (entries.length === 0) {
    return {
      totalAnalyzed: 0,
      uniquePatternCount: 0,
      totalSolved: 0,
      totalUnsolved: 0,
      topics: [],
      topTopics: [],
      mostRepeatedCategory: null,
      topLanguage: null,
      repeatedMistakes: [],
      recommendations: [],
    };
  }

  // 1. Group by (language, topic) so Java, Python, and JavaScript remain strictly separated
  const topicMap = new Map<string, TopicPatternSummary>();
  const categoryCounts = new Map<string, number>();
  const languageCounts = new Map<ProgrammingLanguage, number>();
  const signatureMap = new Map<
    string,
    {
      title: string;
      language: ProgrammingLanguage;
      category: string;
      entries: JournalEntry[];
    }
  >();

  let totalSolved = 0;
  let totalUnsolved = 0;

  const sortedEntries = [...entries].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  for (const entry of sortedEntries) {
    if (entry.status === 'Solved') totalSolved += 1;
    else totalUnsolved += 1;

    const topic = classifyEntryTopic(entry);
    const topicKey = `${entry.language}::${topic}`;

    const existingTopic = topicMap.get(topicKey);
    if (existingTopic) {
      existingTopic.totalCount += 1;
      if (entry.status === 'Solved') existingTopic.solvedCount += 1;
      else existingTopic.unsolvedCount += 1;
      existingTopic.entries.push(entry);
    } else {
      topicMap.set(topicKey, {
        id: topicKey,
        language: entry.language,
        topic,
        totalCount: 1,
        solvedCount: entry.status === 'Solved' ? 1 : 0,
        unsolvedCount: entry.status === 'Unsolved' ? 1 : 0,
        trend: 'Steady',
        latestDate: entry.updatedAt,
        entries: [entry],
      });
    }

    const cat = entry.category.trim() || 'Uncategorized';
    categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
    languageCounts.set(
      entry.language,
      (languageCounts.get(entry.language) ?? 0) + 1
    );

    const sig = normalizeMistakeSignature(entry);
    const existingSig = signatureMap.get(sig);
    if (existingSig) {
      existingSig.entries.push(entry);
    } else {
      signatureMap.set(sig, {
        title: entry.title.replace(/\s*\([^)]*\)\s*$/, '').trim() || entry.title,
        language: entry.language,
        category: cat,
        entries: [entry],
      });
    }
  }

  const topics = Array.from(topicMap.values())
    .map((topicSummary) => {
      const latestStatus = topicSummary.entries[0]?.status;
      let trend: TopicTrend = 'Steady';
      if (topicSummary.solvedCount === topicSummary.totalCount) {
        trend = 'Improving';
      } else if (
        topicSummary.unsolvedCount >= 2 ||
        (latestStatus === 'Unsolved' &&
          topicSummary.unsolvedCount > topicSummary.solvedCount)
      ) {
        trend = 'Needs Focus';
      } else if (
        latestStatus === 'Solved' &&
        topicSummary.solvedCount >= topicSummary.unsolvedCount
      ) {
        trend = 'Improving';
      }
      return {
        ...topicSummary,
        trend,
      };
    })
    .sort((a, b) => {
      if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
      return new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime();
    });

  const topTopics = topics.slice(0, 5);

  const sortedCats = Array.from(categoryCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const mostRepeatedCategory =
    sortedCats.length > 0
      ? { category: sortedCats[0][0], count: sortedCats[0][1] }
      : null;

  const sortedLangs = Array.from(languageCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const topLanguage =
    sortedLangs.length > 0
      ? { language: sortedLangs[0][0], count: sortedLangs[0][1] }
      : null;

  const repeatedMistakes: RepeatedMistakeItem[] = Array.from(
    signatureMap.entries()
  )
    .filter(([, group]) => group.entries.length >= 2)
    .map(([key, group]) => ({
      key,
      title: group.title,
      language: group.language,
      category: group.category,
      count: group.entries.length,
      unsolvedCount: group.entries.filter((e) => e.status === 'Unsolved').length,
      lastSeenAt: group.entries[0].updatedAt,
      latestEntry: group.entries[0],
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime();
    });

  const recommendations = buildRecommendations(topics, sortedCats, entries);

  return {
    totalAnalyzed: entries.length,
    uniquePatternCount: signatureMap.size,
    totalSolved,
    totalUnsolved,
    topics,
    topTopics,
    mostRepeatedCategory,
    topLanguage,
    repeatedMistakes,
    recommendations,
  };
}

function buildRecommendations(
  topics: TopicPatternSummary[],
  sortedCategories: [string, number][],
  entries: JournalEntry[]
): LearningRecommendation[] {
  const recs: LearningRecommendation[] = [];

  for (const t of topics) {
    if (t.topic === 'Uncategorized') continue;

    const moduleRec =
      t.totalCount >= 2 || t.unsolvedCount >= 2
        ? getLanguageDefinition(t.language)?.buildTopicRecommendation?.({
            topic: t.topic,
            totalCount: t.totalCount,
            unsolvedCount: t.unsolvedCount,
          })
        : null;

    if (moduleRec) {
      recs.push({
        id: `rec-mod-${t.id}`,
        language: t.language,
        topic: t.topic,
        message: moduleRec.message,
        actionHint: moduleRec.actionHint,
        relatedCount: t.totalCount,
      });
    } else if ((t.topic === 'Arrays' || t.topic === 'Lists') && t.totalCount >= 2) {
      recs.push({
        id: `rec-array-${t.language}`,
        language: t.language,
        topic: t.topic,
        message: `You have recorded ${t.totalCount} ${t.topic.toLowerCase()}-related mistakes in ${t.language}. Revise indexing boundaries (0 to length - 1) and practice boundary checks.`,
        actionHint: `Review ${t.language} ${t.topic.toLowerCase()} bounds and prefer safe iteration loops.`,
        relatedCount: t.totalCount,
      });
    } else if (
      (t.topic === 'Variables' || t.topic === 'Variables and data types') &&
      t.totalCount >= 2
    ) {
      recs.push({
        id: `rec-vars-${t.language}`,
        language: t.language,
        topic: t.topic,
        message: `You frequently encounter variable-related errors in ${t.language} (${t.totalCount} entries). Review variable declaration, initialization, and scope rules.`,
        actionHint: `Check spelling, scope blocks, and declaration order before using variables.`,
        relatedCount: t.totalCount,
      });
    } else if (
      (t.topic === 'Null handling' || t.topic === 'Undefined and null values') &&
      t.totalCount >= 2
    ) {
      recs.push({
        id: `rec-null-${t.language}`,
        language: t.language,
        topic: t.topic,
        message: `You have ${t.totalCount} ${t.language} mistakes involving missing or null values. Practice verifying object presence before reading properties or calling methods.`,
        actionHint:
          t.language === 'JavaScript'
            ? 'Use optional chaining (?.) and nullish fallbacks (??).'
            : 'Add explicit if (value != null) checks before calling methods.',
        relatedCount: t.totalCount,
      });
    } else if (t.topic === 'Indentation' && t.totalCount >= 2) {
      recs.push({
        id: `rec-indent-${t.language}`,
        language: t.language,
        topic: t.topic,
        message: `You have ${t.totalCount} Python indentation mistakes. Standardize on 4 spaces per block and avoid mixing tabs with spaces.`,
        actionHint: 'Inspect lines right after if, for, while, and def headers.',
        relatedCount: t.totalCount,
      });
    } else if (t.topic === 'Async programming' && t.totalCount >= 2) {
      recs.push({
        id: `rec-async-${t.language}`,
        language: t.language,
        topic: t.topic,
        message: `You have recorded ${t.totalCount} async programming mistakes in JavaScript. Review how async functions, await, and Promises work together.`,
        actionHint: 'Ensure async functions use await before reading resolved values.',
        relatedCount: t.totalCount,
      });
    } else if (t.unsolvedCount >= 2) {
      recs.push({
        id: `rec-unsolved-${t.id}`,
        language: t.language,
        topic: t.topic,
        message: `You currently have ${t.unsolvedCount} unsolved ${t.language} errors under "${t.topic}". Revisit those entries and document their solutions.`,
        actionHint: 'Test the fix in your editor and update the journal status to Solved.',
        relatedCount: t.unsolvedCount,
      });
    }
  }

  // Category-level recommendation for unresolved syntax errors
  const unresolvedSyntax = entries.filter(
    (e) => e.category === 'Syntax Errors' && e.status === 'Unsolved'
  );
  if (unresolvedSyntax.length >= 1) {
    recs.push({
      id: 'rec-syntax-unresolved',
      topic: 'Syntax Errors',
      message: `You have ${unresolvedSyntax.length} unresolved syntax ${
        unresolvedSyntax.length === 1 ? 'error' : 'errors'
      }. Review basic punctuation, brackets, and block formatting rules.`,
      actionHint: 'Check the line immediately above reported syntax errors.',
      relatedCount: unresolvedSyntax.length,
    });
  }

  // If user has entries but none hit >=2 yet, provide an honest starter observation based on top category
  if (recs.length === 0 && sortedCategories.length > 0) {
    const [topCat, topCount] = sortedCategories[0];
    recs.push({
      id: 'rec-starter-observation',
      topic: topCat,
      message: `Your recorded entries so far center on ${topCat} (${topCount} ${
        topCount === 1 ? 'entry' : 'entries'
      }). Continue logging errors as you practice to reveal repeated topic patterns.`,
      actionHint:
        'Check Learn Programming for short fundamentals lessons related to your errors.',
      relatedCount: topCount,
    });
  }

  return recs.slice(0, 6);
}
