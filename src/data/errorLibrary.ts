import { SUPPORTED_LANGUAGES } from '../languages/registry';
import { ErrorKnowledgeItem } from '../types/bugbook';

/**
 * Unified Error Knowledge Library aggregated directly from all supported
 * language modules in the BugBook language registry.
 */
export const ERROR_LIBRARY: ErrorKnowledgeItem[] = SUPPORTED_LANGUAGES.flatMap(
  (lang) => lang.errorLibraryItems
);
