import { PlannedLanguage, ProgrammingLanguage } from '../types/bugbook';
import { C_LANGUAGE_MODULE } from './modules/c';
import { CPP_LANGUAGE_MODULE } from './modules/cpp';
import { CSHARP_LANGUAGE_MODULE } from './modules/csharp';
import { GO_LANGUAGE_MODULE } from './modules/go';
import { JAVA_LANGUAGE_MODULE } from './modules/java';
import { JAVASCRIPT_LANGUAGE_MODULE } from './modules/javascript';
import { PHP_LANGUAGE_MODULE } from './modules/php';
import { PLANNED_LANGUAGE_MODULES } from './modules/planned';
import { PYTHON_LANGUAGE_MODULE } from './modules/python';
import { RUST_LANGUAGE_MODULE } from './modules/rust';
import { LanguageModuleDefinition } from './types';

export const SUPPORTED_LANGUAGES: LanguageModuleDefinition[] = [
  PYTHON_LANGUAGE_MODULE,
  JAVA_LANGUAGE_MODULE,
  JAVASCRIPT_LANGUAGE_MODULE,
  C_LANGUAGE_MODULE,
  CPP_LANGUAGE_MODULE,
  CSHARP_LANGUAGE_MODULE,
  PHP_LANGUAGE_MODULE,
  GO_LANGUAGE_MODULE,
  RUST_LANGUAGE_MODULE,
];

export const PLANNED_LANGUAGES: LanguageModuleDefinition[] = PLANNED_LANGUAGE_MODULES;

export const ALL_REGISTERED_LANGUAGES: LanguageModuleDefinition[] = [
  ...SUPPORTED_LANGUAGES,
  ...PLANNED_LANGUAGES,
];

export const SUPPORTED_LANGUAGE_NAMES: ProgrammingLanguage[] = SUPPORTED_LANGUAGES.map(
  (lang) => lang.name as ProgrammingLanguage
);

export const PLANNED_LANGUAGE_NAMES: PlannedLanguage[] = PLANNED_LANGUAGES.map(
  (lang) => lang.name as PlannedLanguage
);

const BY_NAME = new Map<string, LanguageModuleDefinition>(
  ALL_REGISTERED_LANGUAGES.map((lang) => [lang.name, lang])
);

const BY_ID = new Map<string, LanguageModuleDefinition>(
  ALL_REGISTERED_LANGUAGES.map((lang) => [lang.id, lang])
);

export function isSupportedLanguage(lang: unknown): lang is ProgrammingLanguage {
  return (
    typeof lang === 'string' &&
    SUPPORTED_LANGUAGE_NAMES.includes(lang as ProgrammingLanguage)
  );
}

export function isPlannedLanguage(lang: unknown): lang is PlannedLanguage {
  return (
    typeof lang === 'string' &&
    PLANNED_LANGUAGE_NAMES.includes(lang as PlannedLanguage)
  );
}

export function getLanguageDefinition(
  nameOrId: string
): LanguageModuleDefinition | undefined {
  return BY_NAME.get(nameOrId) ?? BY_ID.get(nameOrId.toLowerCase());
}

export function getLanguageAccentColor(language: string): string {
  return getLanguageDefinition(language)?.accentColor ?? '#38BDF8';
}

export function inferLanguageFromInput(params: {
  errorMessage: string;
  code: string;
  currentLanguage?: ProgrammingLanguage;
}): {
  language: ProgrammingLanguage;
  score: number;
  reason: string;
} | null {
  const combined = `${params.errorMessage || ''}\n${params.code || ''}`.trim();
  if (combined.length < 4) return null;

  let best: { language: ProgrammingLanguage; score: number; reason: string } | null = null;
  let runnerUpScore = 0;

  for (const mod of SUPPORTED_LANGUAGES) {
    let score = 0;
    let topReason = '';
    let topWeight = 0;

    for (const signal of mod.autoDetectSignals) {
      if (signal.pattern.test(combined)) {
        score += signal.weight;
        if (signal.weight > topWeight) {
          topWeight = signal.weight;
          topReason = signal.reason;
        }
      }
    }

    if (score > (best?.score ?? 0)) {
      runnerUpScore = best?.score ?? 0;
      best = {
        language: mod.name as ProgrammingLanguage,
        score,
        reason: topReason || `${mod.displayName} syntax or diagnostic signature detected`,
      };
    } else if (score > runnerUpScore) {
      runnerUpScore = score;
    }
  }

  // Only surface confident automatic suggestions clearly separated from runner-up
  if (!best || best.score < 45 || best.score - runnerUpScore < 15) {
    return null;
  }

  if (params.currentLanguage && best.language === params.currentLanguage) {
    return null;
  }

  return best;
}
