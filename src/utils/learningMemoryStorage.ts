import { isSupportedLanguage } from '../languages/registry';
import {
  ArenaAttemptRecord,
  JournalEntry,
  LearningGoal,
  LearningMemoryEvent,
  LearningMemoryState,
  PracticeAttemptRecord,
  ProgrammingLanguage,
  RevisionCadence,
  RevisionItem,
  RevisionOutcome,
} from '../types/bugbook';
import { createUniqueId } from './id';

export const LEARNING_MEMORY_KEY = 'bugbook_learning_memory_v1';
const MAX_ACTIVITY_LOG = 250;
const MAX_REVISION_ITEMS = 300;

export const DEFAULT_LEARNING_MEMORY: LearningMemoryState = {
  schemaVersion: 1,
  goals: [],
  revisionItems: [],
  activityLog: [],
  studiedTopics: [],
  completedTopics: [],
  completedPathSteps: [],
};

const CADENCE_INTERVALS: Record<RevisionCadence, number[]> = {
  intensive: [1, 2, 4, 7, 14],
  balanced: [1, 3, 7, 14, 30],
  relaxed: [2, 5, 10, 21, 30],
};

function addDaysIso(fromIso: string, days: number): string {
  const base = new Date(fromIso);
  if (Number.isNaN(base.getTime())) {
    const now = new Date();
    now.setDate(now.getDate() + days);
    return now.toISOString();
  }
  base.setDate(base.getDate() + days);
  return base.toISOString();
}

export function isValidLearningGoal(item: unknown): item is LearningGoal {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const g = item as Record<string, unknown>;
  const validLang = g.language === 'All' || isSupportedLanguage(g.language);
  return (
    typeof g.id === 'string' &&
    g.id.trim().length > 0 &&
    typeof g.title === 'string' &&
    g.title.trim().length > 0 &&
    validLang &&
    typeof g.completed === 'boolean' &&
    typeof g.createdAt === 'string' &&
    !Number.isNaN(Date.parse(g.createdAt))
  );
}

export function isValidRevisionItem(item: unknown): item is RevisionItem {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const r = item as Record<string, unknown>;
  const validStatus =
    r.status === 'Due' || r.status === 'Scheduled' || r.status === 'Understood';
  const validSource =
    r.sourceType === 'analyzer' ||
    r.sourceType === 'journal' ||
    r.sourceType === 'library' ||
    r.sourceType === 'practice' ||
    r.sourceType === 'arena';
  return (
    typeof r.id === 'string' &&
    r.id.trim().length > 0 &&
    validSource &&
    isSupportedLanguage(r.language) &&
    typeof r.title === 'string' &&
    r.title.trim().length > 0 &&
    typeof r.topic === 'string' &&
    typeof r.errorCategory === 'string' &&
    typeof r.codeSnippet === 'string' &&
    typeof r.explanation === 'string' &&
    typeof r.solution === 'string' &&
    validStatus &&
    typeof r.intervalDays === 'number' &&
    Number.isFinite(r.intervalDays) &&
    typeof r.repetitionCount === 'number' &&
    Number.isFinite(r.repetitionCount) &&
    Array.isArray(r.understandingHistory) &&
    typeof r.nextReviewAt === 'string' &&
    !Number.isNaN(Date.parse(r.nextReviewAt)) &&
    typeof r.createdAt === 'string' &&
    !Number.isNaN(Date.parse(r.createdAt)) &&
    typeof r.updatedAt === 'string' &&
    !Number.isNaN(Date.parse(r.updatedAt))
  );
}

export function isValidMemoryEvent(item: unknown): item is LearningMemoryEvent {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const ev = item as Record<string, unknown>;
  const validLang = ev.language === 'General' || isSupportedLanguage(ev.language);
  const validType =
    ev.type === 'analyzed' ||
    ev.type === 'journal-saved' ||
    ev.type === 'practice' ||
    ev.type === 'arena' ||
    ev.type === 'revision' ||
    ev.type === 'goal' ||
    ev.type === 'path-step';
  return (
    typeof ev.id === 'string' &&
    ev.id.trim().length > 0 &&
    validType &&
    validLang &&
    typeof ev.topic === 'string' &&
    typeof ev.title === 'string' &&
    typeof ev.timestamp === 'string' &&
    !Number.isNaN(Date.parse(ev.timestamp))
  );
}

export function normalizeLearningMemory(raw: unknown): LearningMemoryState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return DEFAULT_LEARNING_MEMORY;
  }
  const obj = raw as Record<string, unknown>;
  const goals = Array.isArray(obj.goals)
    ? obj.goals.filter(isValidLearningGoal)
    : [];
  const revisionItems = Array.isArray(obj.revisionItems)
    ? obj.revisionItems.filter(isValidRevisionItem).slice(0, MAX_REVISION_ITEMS)
    : [];
  const activityLog = Array.isArray(obj.activityLog)
    ? obj.activityLog.filter(isValidMemoryEvent).slice(0, MAX_ACTIVITY_LOG)
    : [];
  const studiedTopics = Array.isArray(obj.studiedTopics)
    ? Array.from(
        new Set(
          obj.studiedTopics.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        )
      )
    : [];
  const completedTopics = Array.isArray(obj.completedTopics)
    ? Array.from(
        new Set(
          obj.completedTopics.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        )
      )
    : [];
  const completedPathSteps = Array.isArray(obj.completedPathSteps)
    ? Array.from(
        new Set(
          obj.completedPathSteps.filter(
            (t): t is string => typeof t === 'string' && t.trim().length > 0
          )
        )
      )
    : [];

  return {
    schemaVersion: 1,
    goals,
    revisionItems,
    activityLog,
    studiedTopics,
    completedTopics,
    completedPathSteps,
  };
}

export function loadLearningMemory(): LearningMemoryState {
  try {
    const raw = localStorage.getItem(LEARNING_MEMORY_KEY);
    if (!raw) return DEFAULT_LEARNING_MEMORY;
    return normalizeLearningMemory(JSON.parse(raw));
  } catch {
    return DEFAULT_LEARNING_MEMORY;
  }
}

export function saveLearningMemory(state: LearningMemoryState): boolean {
  try {
    localStorage.setItem(LEARNING_MEMORY_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearLearningMemory(): void {
  try {
    localStorage.removeItem(LEARNING_MEMORY_KEY);
  } catch {
    // Ignore safely
  }
}

export function getInitialIntervalDays(cadence: RevisionCadence = 'balanced'): number {
  return CADENCE_INTERVALS[cadence][0];
}

export function getNextIntervalDays(
  currentRepetition: number,
  outcome: RevisionOutcome,
  cadence: RevisionCadence = 'balanced'
): number {
  const ladder = CADENCE_INTERVALS[cadence];
  if (outcome === 'needs-review') {
    return ladder[0];
  }
  const index = Math.min(Math.max(0, currentRepetition), ladder.length - 1);
  return ladder[index];
}

export function isRevisionItemDue(
  item: RevisionItem,
  nowMs: number = Date.now()
): boolean {
  if (item.status === 'Due') return true;
  if (item.status === 'Understood') return false;
  const dueMs = Date.parse(item.nextReviewAt);
  if (Number.isNaN(dueMs)) return true;
  return dueMs <= nowMs;
}

export function scheduleRevisionItem(
  state: LearningMemoryState,
  candidate: {
    sourceType: RevisionItem['sourceType'];
    sourceId?: string;
    language: ProgrammingLanguage;
    title: string;
    topic: string;
    errorCategory: string;
    codeSnippet: string;
    explanation: string;
    solution: string;
    dueImmediately?: boolean;
  },
  cadence: RevisionCadence = 'balanced',
  nowIso: string = new Date().toISOString()
): { nextState: LearningMemoryState; item: RevisionItem; isDuplicate: boolean } {
  const normalizedTitle = candidate.title.trim().toLowerCase();
  const existing = state.revisionItems.find(
    (item) =>
      item.language === candidate.language &&
      item.title.trim().toLowerCase() === normalizedTitle &&
      (candidate.sourceId ? item.sourceId === candidate.sourceId || true : true)
  );

  if (existing) {
    return { nextState: state, item: existing, isDuplicate: true };
  }

  const intervalDays = getInitialIntervalDays(cadence);
  const dueNow = candidate.dueImmediately ?? true;
  const newItem: RevisionItem = {
    id: createUniqueId('rev'),
    sourceType: candidate.sourceType,
    sourceId: candidate.sourceId,
    language: candidate.language,
    title: candidate.title.trim(),
    topic: candidate.topic.trim() || candidate.errorCategory || 'General',
    errorCategory: candidate.errorCategory || 'Runtime Errors',
    codeSnippet: candidate.codeSnippet,
    explanation: candidate.explanation,
    solution: candidate.solution,
    status: dueNow ? 'Due' : 'Scheduled',
    intervalDays,
    repetitionCount: 0,
    understandingHistory: [
      {
        attemptedAt: nowIso,
        outcome: 'needs-review',
        note: 'Added to spaced revision queue',
      },
    ],
    nextReviewAt: dueNow ? nowIso : addDaysIso(nowIso, intervalDays),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const topicKey = `${candidate.language}::${newItem.topic}`;
  const studiedTopics = state.studiedTopics.includes(topicKey)
    ? state.studiedTopics
    : [...state.studiedTopics, topicKey];

  const event: LearningMemoryEvent = {
    id: createUniqueId('mem'),
    type: 'revision',
    language: candidate.language,
    topic: newItem.topic,
    title: `Scheduled revision: ${newItem.title}`,
    outcome: 'needs-review',
    timestamp: nowIso,
  };

  return {
    item: newItem,
    isDuplicate: false,
    nextState: {
      ...state,
      revisionItems: [newItem, ...state.revisionItems].slice(0, MAX_REVISION_ITEMS),
      activityLog: [event, ...state.activityLog].slice(0, MAX_ACTIVITY_LOG),
      studiedTopics,
    },
  };
}

export function recordRevisionReview(
  state: LearningMemoryState,
  revisionId: string,
  outcome: RevisionOutcome,
  note?: string,
  cadence: RevisionCadence = 'balanced',
  nowIso: string = new Date().toISOString()
): LearningMemoryState {
  const target = state.revisionItems.find((r) => r.id === revisionId);
  if (!target) return state;

  const nextRep = outcome === 'needs-review' ? 0 : target.repetitionCount + 1;
  const nextInterval = getNextIntervalDays(nextRep, outcome, cadence);
  const nextStatus: RevisionItem['status'] =
    outcome === 'understood' && nextRep >= 2
      ? 'Understood'
      : outcome === 'needs-review'
        ? 'Due'
        : 'Scheduled';
  const nextReviewAt =
    outcome === 'needs-review' ? nowIso : addDaysIso(nowIso, nextInterval);

  const updatedItem: RevisionItem = {
    ...target,
    status: nextStatus,
    intervalDays: nextInterval,
    repetitionCount: nextRep,
    understandingHistory: [
      ...target.understandingHistory,
      {
        attemptedAt: nowIso,
        outcome,
        ...(note && note.trim() ? { note: note.trim() } : {}),
      },
    ],
    lastReviewedAt: nowIso,
    nextReviewAt,
    updatedAt: nowIso,
  };

  const topicKey = `${target.language}::${target.topic}`;
  const completedTopics =
    nextStatus === 'Understood' && !state.completedTopics.includes(topicKey)
      ? [...state.completedTopics, topicKey]
      : state.completedTopics;

  const event: LearningMemoryEvent = {
    id: createUniqueId('mem'),
    type: 'revision',
    language: target.language,
    topic: target.topic,
    title: `${target.title} (${outcome === 'needs-review' ? 'Needs more practice' : outcome === 'improved' ? 'Improved' : 'Understood'})`,
    outcome: outcome === 'needs-review' ? 'needs-review' : 'understood',
    timestamp: nowIso,
  };

  return {
    ...state,
    revisionItems: state.revisionItems.map((r) =>
      r.id === revisionId ? updatedItem : r
    ),
    completedTopics,
    activityLog: [event, ...state.activityLog].slice(0, MAX_ACTIVITY_LOG),
  };
}

export function appendMemoryEvent(
  state: LearningMemoryState,
  eventInput: Omit<LearningMemoryEvent, 'id' | 'timestamp'> & {
    timestamp?: string;
    markStudiedTopic?: boolean;
  }
): LearningMemoryState {
  const nowIso = eventInput.timestamp ?? new Date().toISOString();
  const event: LearningMemoryEvent = {
    id: createUniqueId('mem'),
    type: eventInput.type,
    language: eventInput.language,
    topic: eventInput.topic,
    title: eventInput.title,
    outcome: eventInput.outcome,
    timestamp: nowIso,
  };

  let studiedTopics = state.studiedTopics;
  if (
    eventInput.markStudiedTopic &&
    eventInput.language !== 'General' &&
    eventInput.topic.trim()
  ) {
    const key = `${eventInput.language}::${eventInput.topic.trim()}`;
    if (!studiedTopics.includes(key)) {
      studiedTopics = [...studiedTopics, key];
    }
  }

  return {
    ...state,
    studiedTopics,
    activityLog: [event, ...state.activityLog].slice(0, MAX_ACTIVITY_LOG),
  };
}

export function addLearningGoal(
  state: LearningMemoryState,
  input: {
    title: string;
    language: ProgrammingLanguage | 'All';
    targetTopic?: string;
  },
  nowIso: string = new Date().toISOString()
): LearningMemoryState {
  const cleanTitle = input.title.trim();
  if (!cleanTitle) return state;
  const goal: LearningGoal = {
    id: createUniqueId('goal'),
    title: cleanTitle,
    language: input.language,
    targetTopic: input.targetTopic?.trim() || undefined,
    completed: false,
    createdAt: nowIso,
  };
  const next = {
    ...state,
    goals: [goal, ...state.goals],
  };
  return appendMemoryEvent(next, {
    type: 'goal',
    language: input.language === 'All' ? 'General' : input.language,
    topic: input.targetTopic?.trim() || 'Learning Goal',
    title: `Added goal: ${cleanTitle}`,
    timestamp: nowIso,
  });
}

export function toggleLearningGoal(
  state: LearningMemoryState,
  goalId: string,
  nowIso: string = new Date().toISOString()
): LearningMemoryState {
  const target = state.goals.find((g) => g.id === goalId);
  if (!target) return state;
  const nextCompleted = !target.completed;
  const nextGoals = state.goals.map((g) =>
    g.id === goalId
      ? {
          ...g,
          completed: nextCompleted,
          completedAt: nextCompleted ? nowIso : undefined,
        }
      : g
  );
  const nextState: LearningMemoryState = {
    ...state,
    goals: nextGoals,
  };
  if (!nextCompleted) return nextState;
  return appendMemoryEvent(nextState, {
    type: 'goal',
    language: target.language === 'All' ? 'General' : target.language,
    topic: target.targetTopic || 'Learning Goal',
    title: `Completed goal: ${target.title}`,
    outcome: 'completed',
    timestamp: nowIso,
  });
}

export function removeLearningGoal(
  state: LearningMemoryState,
  goalId: string
): LearningMemoryState {
  return {
    ...state,
    goals: state.goals.filter((g) => g.id !== goalId),
  };
}

export function togglePathStepCompleted(
  state: LearningMemoryState,
  stepId: string,
  language: ProgrammingLanguage,
  topicTitle: string,
  nowIso: string = new Date().toISOString()
): LearningMemoryState {
  const exists = state.completedPathSteps.includes(stepId);
  const nextSteps = exists
    ? state.completedPathSteps.filter((id) => id !== stepId)
    : [...state.completedPathSteps, stepId];
  const topicKey = `${language}::${topicTitle}`;
  const studiedTopics =
    !exists && !state.studiedTopics.includes(topicKey)
      ? [...state.studiedTopics, topicKey]
      : state.studiedTopics;

  const base: LearningMemoryState = {
    ...state,
    completedPathSteps: nextSteps,
    studiedTopics,
  };

  if (exists) return base;
  return appendMemoryEvent(base, {
    type: 'path-step',
    language,
    topic: topicTitle,
    title: `Completed path step: ${topicTitle}`,
    outcome: 'completed',
    timestamp: nowIso,
  });
}

export interface BeforeAfterComparison {
  hasComparisonData: boolean;
  journalResolvedCount: number;
  journalTotalCount: number;
  revisionImprovedCount: number;
  revisionUnderstoodCount: number;
  revisionTotalCount: number;
  practiceFirstAccuracy: number | null;
  practiceRecentAccuracy: number | null;
  practiceDeltaPercent: number | null;
  topicProgressions: {
    language: ProgrammingLanguage;
    topic: string;
    initialSignal: string;
    currentSignal: string;
    improved: boolean;
  }[];
}

export function computeBeforeAfterComparison(params: {
  entries: JournalEntry[];
  practiceHistory: PracticeAttemptRecord[];
  arenaHistory: ArenaAttemptRecord[];
  learningMemory: LearningMemoryState;
}): BeforeAfterComparison {
  const { entries, practiceHistory, arenaHistory, learningMemory } = params;

  const revisionItems = learningMemory.revisionItems;
  const revisionImprovedCount = revisionItems.filter((item) => {
    if (item.understandingHistory.length < 2) {
      return item.status === 'Understood';
    }
    const first = item.understandingHistory[0].outcome;
    const last = item.understandingHistory[item.understandingHistory.length - 1].outcome;
    return (
      (first === 'needs-review' && (last === 'improved' || last === 'understood')) ||
      (first === 'improved' && last === 'understood') ||
      item.status === 'Understood'
    );
  }).length;
  const revisionUnderstoodCount = revisionItems.filter(
    (item) => item.status === 'Understood'
  ).length;

  const sortedPractice = [...practiceHistory].sort(
    (a, b) => Date.parse(a.attemptedAt) - Date.parse(b.attemptedAt)
  );
  let practiceFirstAccuracy: number | null = null;
  let practiceRecentAccuracy: number | null = null;
  let practiceDeltaPercent: number | null = null;

  if (sortedPractice.length >= 4) {
    const mid = Math.floor(sortedPractice.length / 2);
    const early = sortedPractice.slice(0, mid);
    const recent = sortedPractice.slice(mid);
    practiceFirstAccuracy = Math.round(
      (early.filter((p) => p.isCorrect).length / early.length) * 100
    );
    practiceRecentAccuracy = Math.round(
      (recent.filter((p) => p.isCorrect).length / recent.length) * 100
    );
    practiceDeltaPercent = practiceRecentAccuracy - practiceFirstAccuracy;
  }

  const topicProgressions: BeforeAfterComparison['topicProgressions'] = [];
  const seenKeys = new Set<string>();

  for (const item of revisionItems) {
    const key = `${item.language}::${item.topic}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    const first = item.understandingHistory[0]?.outcome ?? 'needs-review';
    const last =
      item.understandingHistory[item.understandingHistory.length - 1]?.outcome ??
      first;
    topicProgressions.push({
      language: item.language,
      topic: item.topic,
      initialSignal:
        first === 'needs-review'
          ? 'Flagged for revision'
          : first === 'improved'
            ? 'Partially understood'
            : 'Understood',
      currentSignal:
        item.status === 'Understood'
          ? 'Understood across reviews'
          : last === 'improved'
            ? `Improved (${item.repetitionCount} review${item.repetitionCount === 1 ? '' : 's'})`
            : 'Still practicing',
      improved:
        item.status === 'Understood' ||
        (first === 'needs-review' && last !== 'needs-review'),
    });
  }

  // Also include topics where Arena failed earlier and succeeded later
  const arenaByTopic = new Map<string, ArenaAttemptRecord[]>();
  for (const a of [...arenaHistory].sort(
    (a, b) => Date.parse(a.attemptedAt) - Date.parse(b.attemptedAt)
  )) {
    const k = `${a.language}::${a.topic}`;
    const arr = arenaByTopic.get(k) ?? [];
    arr.push(a);
    arenaByTopic.set(k, arr);
  }
  for (const [key, list] of arenaByTopic.entries()) {
    if (seenKeys.has(key) || list.length < 2) continue;
    const first = list[0];
    const last = list[list.length - 1];
    if (!first.solved && last.solved) {
      seenKeys.add(key);
      topicProgressions.push({
        language: first.language,
        topic: first.topic,
        initialSignal: 'Initial Arena challenge failed',
        currentSignal: 'Solved after debugging retry',
        improved: true,
      });
    }
  }

  const journalResolvedCount = entries.filter((e) => e.status === 'Solved').length;

  const hasComparisonData =
    entries.length > 0 ||
    revisionItems.length > 0 ||
    sortedPractice.length >= 4 ||
    topicProgressions.length > 0;

  return {
    hasComparisonData,
    journalResolvedCount,
    journalTotalCount: entries.length,
    revisionImprovedCount,
    revisionUnderstoodCount,
    revisionTotalCount: revisionItems.length,
    practiceFirstAccuracy,
    practiceRecentAccuracy,
    practiceDeltaPercent,
    topicProgressions: topicProgressions.slice(0, 6),
  };
}

export function mergeLearningMemoryStates(
  current: LearningMemoryState,
  incoming: LearningMemoryState
): LearningMemoryState {
  const goalMap = new Map<string, LearningGoal>();
  for (const g of [...current.goals, ...incoming.goals]) {
    if (!goalMap.has(g.id)) goalMap.set(g.id, g);
  }

  const revMap = new Map<string, RevisionItem>();
  for (const r of [...current.revisionItems, ...incoming.revisionItems]) {
    const key = `${r.language}::${r.title.trim().toLowerCase()}`;
    if (!revMap.has(key)) revMap.set(key, r);
  }

  const eventMap = new Map<string, LearningMemoryEvent>();
  for (const ev of [...current.activityLog, ...incoming.activityLog]) {
    if (!eventMap.has(ev.id)) eventMap.set(ev.id, ev);
  }
  const mergedEvents = Array.from(eventMap.values())
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, MAX_ACTIVITY_LOG);

  return {
    schemaVersion: 1,
    goals: Array.from(goalMap.values()),
    revisionItems: Array.from(revMap.values()).slice(0, MAX_REVISION_ITEMS),
    activityLog: mergedEvents,
    studiedTopics: Array.from(
      new Set([...current.studiedTopics, ...incoming.studiedTopics])
    ),
    completedTopics: Array.from(
      new Set([...current.completedTopics, ...incoming.completedTopics])
    ),
    completedPathSteps: Array.from(
      new Set([...current.completedPathSteps, ...incoming.completedPathSteps])
    ),
  };
}
