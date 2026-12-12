import {
  DebuggingNote,
  DifficultyLevel,
  ErrorCategory,
  ErrorKnowledgeItem,
  JournalEntry,
  JournalStatus,
  LearningPath,
  LearningPathStep,
  LessonItem,
  PracticeQuestion,
  ProgrammingLanguage,
} from '../types/bugbook';

export function filterErrorLibrary(
  items: ErrorKnowledgeItem[],
  filters: {
    search: string;
    language: ProgrammingLanguage | 'All';
    category: ErrorCategory | 'All';
    difficulty: DifficultyLevel | 'All';
    topic?: string | 'All';
    errorType?: string | 'All';
  }
): ErrorKnowledgeItem[] {
  const q = filters.search.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.language !== 'All' && item.language !== filters.language) return false;
    if (filters.category !== 'All' && item.category !== filters.category) return false;
    if (filters.difficulty !== 'All' && item.difficulty !== filters.difficulty) return false;
    if (filters.topic && filters.topic !== 'All' && item.topic !== filters.topic) {
      return false;
    }
    if (
      filters.errorType &&
      filters.errorType !== 'All' &&
      item.errorType !== filters.errorType
    ) {
      return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.language.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.topic?.toLowerCase().includes(q) ?? false) ||
      (item.errorType?.toLowerCase().includes(q) ?? false) ||
      (item.relatedConcept?.toLowerCase().includes(q) ?? false) ||
      item.shortExplanation.toLowerCase().includes(q) ||
      item.simpleExplanation.toLowerCase().includes(q)
    );
  });
}

export function filterJournalEntries(
  entries: JournalEntry[],
  filters: {
    search: string;
    language: ProgrammingLanguage | 'All';
    status: JournalStatus | 'All';
    category: string | 'All';
    tag?: string | 'All';
  }
): JournalEntry[] {
  const q = filters.search.trim().toLowerCase();
  const tagFilter = filters.tag && filters.tag !== 'All' ? filters.tag.toLowerCase() : null;
  return entries
    .filter((entry) => {
      if (filters.language !== 'All' && entry.language !== filters.language) return false;
      if (filters.status !== 'All' && entry.status !== filters.status) return false;
      if (filters.category !== 'All' && entry.category !== filters.category) return false;
      if (
        tagFilter &&
        !(entry.tags ?? []).some((t) => t.toLowerCase() === tagFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.errorMessage.toLowerCase().includes(q) ||
        entry.explanation.toLowerCase().includes(q) ||
        entry.solution.toLowerCase().includes(q) ||
        entry.personalNote.toLowerCase().includes(q) ||
        entry.language.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        (entry.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function filterDebuggingNotes(
  notes: DebuggingNote[],
  filters: {
    search: string;
    language: ProgrammingLanguage | 'All';
  }
): DebuggingNote[] {
  const q = filters.search.trim().toLowerCase();
  return notes
    .filter((note) => {
      if (filters.language !== 'All' && note.language !== filters.language) {
        return false;
      }
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.tips.toLowerCase().includes(q) ||
        note.codeSnippet.toLowerCase().includes(q) ||
        note.language.toLowerCase().includes(q)
      );
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
}

export interface GlobalTopicMatch {
  language: ProgrammingLanguage;
  topic: string;
}

export interface GlobalLearningPathMatch {
  path: LearningPath;
  step: LearningPathStep;
}

export interface GlobalSearchResults {
  library: ErrorKnowledgeItem[];
  savedLibrary: ErrorKnowledgeItem[];
  journal: JournalEntry[];
  notes: DebuggingNote[];
  lessons: LessonItem[];
  topics: GlobalTopicMatch[];
  practiceQuestions: PracticeQuestion[];
  learningPaths: GlobalLearningPathMatch[];
}

export function runGlobalSearch(
  query: string,
  library: ErrorKnowledgeItem[],
  journal: JournalEntry[],
  lessons: LessonItem[],
  notes: DebuggingNote[] = [],
  options?: {
    practiceQuestions?: PracticeQuestion[];
    learningPaths?: LearningPath[];
  }
): GlobalSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      library: [],
      savedLibrary: [],
      journal: [],
      notes: [],
      lessons: [],
      topics: [],
      practiceQuestions: [],
      learningPaths: [],
    };
  }

  const matchedLibrary = library.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.language.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.topic?.toLowerCase().includes(q) ?? false) ||
      item.shortExplanation.toLowerCase().includes(q)
  );

  const savedLibrary = matchedLibrary
    .filter((item) => Boolean(item.isCustomSaved))
    .slice(0, 4);

  const curatedOrAllLibrary = matchedLibrary.slice(0, 5);

  const topicMap = new Map<string, GlobalTopicMatch>();
  for (const item of library) {
    if (!item.topic) continue;
    if (
      item.topic.toLowerCase().includes(q) ||
      item.language.toLowerCase().includes(q)
    ) {
      const k = `${item.language}::${item.topic}`;
      if (!topicMap.has(k)) {
        topicMap.set(k, { language: item.language, topic: item.topic });
      }
    }
  }
  for (const pq of options?.practiceQuestions ?? []) {
    if (
      pq.topic.toLowerCase().includes(q) ||
      pq.language.toLowerCase().includes(q)
    ) {
      const k = `${pq.language}::${pq.topic}`;
      if (!topicMap.has(k)) {
        topicMap.set(k, { language: pq.language, topic: pq.topic });
      }
    }
  }

  const practiceQuestions = (options?.practiceQuestions ?? [])
    .filter(
      (pq) =>
        pq.question.toLowerCase().includes(q) ||
        pq.topic.toLowerCase().includes(q) ||
        pq.language.toLowerCase().includes(q) ||
        pq.relatedConcept.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const learningPaths: GlobalLearningPathMatch[] = [];
  for (const path of options?.learningPaths ?? []) {
    for (const step of path.steps) {
      if (
        path.language.toLowerCase().includes(q) ||
        step.title.toLowerCase().includes(q) ||
        step.conceptSummary.toLowerCase().includes(q) ||
        step.commonMistake.toLowerCase().includes(q)
      ) {
        learningPaths.push({ path, step });
      }
    }
  }

  return {
    library: curatedOrAllLibrary,
    savedLibrary,
    journal: journal
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.errorMessage.toLowerCase().includes(q) ||
          entry.language.toLowerCase().includes(q) ||
          (entry.tags ?? []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 5),
    notes: notes
      .filter(
        (note) =>
          note.title.toLowerCase().includes(q) ||
          note.tips.toLowerCase().includes(q) ||
          note.language.toLowerCase().includes(q)
      )
      .slice(0, 4),
    lessons: lessons
      .filter(
        (lesson) =>
          lesson.title.toLowerCase().includes(q) ||
          lesson.category.toLowerCase().includes(q) ||
          lesson.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 4),
    topics: Array.from(topicMap.values()).slice(0, 5),
    practiceQuestions,
    learningPaths: learningPaths.slice(0, 4),
  };
}
