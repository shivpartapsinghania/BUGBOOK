# Adding or Promoting a Language in BugBook

BugBook separates language intelligence from the React UI through a centralized, strongly-typed module registry (`src/languages/registry.ts`).

## 1. Planned vs. Supported Status

- **Supported (`supportStatus: 'supported'`)**: The language has error detection rules, static heuristics, line/symbol extraction patterns, topic classification rules, example inputs, knowledge entries, and automated test coverage.
- **Planned (`supportStatus: 'planned'`)**: Listed in `src/languages/modules/planned.ts` so contributors can see the roadmap (`Kotlin`, `TypeScript`, `Swift`, `Ruby`, `SQL`, `R`), while keeping selectors honest and preventing unsupported analysis claims.

## 2. Step-by-Step Guide to Adding a Language

1. **Create a module file** in `src/languages/modules/<language>.ts` implementing `LanguageModuleDefinition` (see `src/languages/types.ts`).
2. **Define all required module fields**:
   - `id`, `name`, `displayName`, `supportStatus: 'supported'`, `shortBadge`, `accentColor`, `fileExtensions`
   - `supportedCategories` (subset of `Syntax Errors`, `Compilation Errors`, `Runtime Errors`, `Type Errors`, `Logical Errors`)
   - `aliases` (normalized shorthand error strings mapped to entry IDs)
   - `exampleErrorMessages` (at least one verified, realistic example with code + error output)
   - `explanationTemplate` and `validationCapabilities` (`compilerVerified` must remain `false` unless wired to a real sandboxed compiler)
   - `linePatterns`, `symbolPatterns`, `autoDetectSignals`, and optional `runStaticChecks` / `disambiguateScore`
   - `topicRules` and optional `buildTopicRecommendation` for Mistake Patterns integration
   - `errorLibraryItems` covering the language's core beginner/intermediate error categories with `topic`, `errorType`, `severity`, and `relatedConcept`
3. **Update the union type** `ProgrammingLanguage` in `src/types/bugbook.ts` (and move the language name out of `PlannedLanguage` / `src/languages/modules/planned.ts`).
4. **Register the module** inside `SUPPORTED_LANGUAGES` in `src/languages/registry.ts`.
   - `ERROR_LIBRARY`, the searchable `<LanguageSelector />`, Error Analyzer, Error Library filters, Learning Journal forms, Mistake Patterns, Progress statistics, and Export/Import validation automatically consume `registry.ts`.
5. **Add automated Vitest cases** in `src/test/multiLanguageAnalyzer.test.tsx` verifying known errors, stack-trace line parsing, static code heuristics, and false-positive rejection.
