import { PlannedLanguage } from '../../types/bugbook';
import { LanguageModuleDefinition } from '../types';

function makePlannedModule(params: {
  id: string;
  name: PlannedLanguage;
  shortBadge: string;
  accentColor: string;
  fileExtensions: string[];
}): LanguageModuleDefinition {
  return {
    id: params.id,
    name: params.name,
    displayName: params.name,
    supportStatus: 'planned',
    shortBadge: params.shortBadge,
    accentColor: params.accentColor,
    fileExtensions: params.fileExtensions,
    supportedCategories: [],
    aliases: {},
    exampleErrorMessages: [],
    explanationTemplate: {
      summaryPrefix: `${params.name} error detection is planned for a future update.`,
      fixChecklistLead: 'No curated rules available yet.',
    },
    validationCapabilities: {
      patternDetection: false,
      staticCodeHeuristics: false,
      stackTraceLocationParsing: false,
      autoLanguageSuggestion: false,
      compilerVerified: false,
    },
    topicRules: [],
    linePatterns: [],
    symbolPatterns: [],
    autoDetectSignals: [],
    errorLibraryItems: [],
  };
}

/**
 * Planned languages prepared in the extensible registry.
 * Explicitly marked supportStatus: 'planned' so the UI never claims full support
 * until detection rules and automated tests are implemented.
 */
export const PLANNED_LANGUAGE_MODULES: LanguageModuleDefinition[] = [
  makePlannedModule({
    id: 'kotlin',
    name: 'Kotlin',
    shortBadge: 'KT',
    accentColor: '#A855F7',
    fileExtensions: ['.kt', '.kts'],
  }),
  makePlannedModule({
    id: 'typescript',
    name: 'TypeScript',
    shortBadge: 'TS',
    accentColor: '#3B82F6',
    fileExtensions: ['.ts', '.tsx'],
  }),
  makePlannedModule({
    id: 'swift',
    name: 'Swift',
    shortBadge: 'SW',
    accentColor: '#F97316',
    fileExtensions: ['.swift'],
  }),
  makePlannedModule({
    id: 'ruby',
    name: 'Ruby',
    shortBadge: 'RB',
    accentColor: '#E11D48',
    fileExtensions: ['.rb'],
  }),
  makePlannedModule({
    id: 'sql',
    name: 'SQL',
    shortBadge: 'SQL',
    accentColor: '#14B8A6',
    fileExtensions: ['.sql'],
  }),
  makePlannedModule({
    id: 'r',
    name: 'R',
    shortBadge: 'R',
    accentColor: '#6366F1',
    fileExtensions: ['.r', '.R'],
  }),
];
