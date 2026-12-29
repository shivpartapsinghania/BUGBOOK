# BUGBOOK — Complete Developer Learning & Debugging Platform

## Product identity

A unified platform with two equally important outcomes:
1. Help developers understand, diagnose, and fix code issues.
2. Help learners build programming skill through lessons, practice, challenges, and revision.

Debugging remains the product's strongest entry point.

## Proposed primary navigation (9 destinations)

1. Dashboard
2. Smart Code Analyzer
3. AI Debugging Assistant (AI Mentor + Advanced Debugging Lab)
4. Error Library
5. Learning Journal
6. Practice Studio (includes Learn Programming lessons and learning paths)
7. My Progress (includes Mistake Patterns)
8. Debugging Arena
9. Settings

## Consolidation rules

- Do not delete data models or localStorage keys merely to simplify navigation.
- Keep Mistake Patterns available as a section within My Progress.
- Keep lessons and learning paths available within Practice Studio.
- Combine AI Mentor chat and AI code review under one AI Debugging Assistant destination, with clear modes.
- Keep Debugging Arena separate because challenge-based practice is a distinct workflow.
- Preserve all nine language choices while clearly identifying actual analyzer coverage per language.

## Engineering sequence

### Phase 1 — Smart Analyzer foundation (included in v2.4.0)
- Optional error-message input.
- Code-only local static analysis.
- Explicit opt-in AI code review.
- Honest source labels and non-execution disclosure.

### Phase 2 — Navigation consolidation
- Build the combined AI Debugging Assistant workspace.
- Integrate Mistake Patterns into My Progress.
- Integrate Learn Programming into Practice Studio.
- Preserve deep links and cross-page navigation.
- Add migration tests for old navigation IDs and persisted data.

### Phase 3 — Learning intelligence
- Connect analyzer findings to journal, revision, and practice recommendations.
- Recommend lessons based on repeated mistakes.
- Avoid duplicate charts and vanity metrics.

### Phase 4 — Reliability and performance
- Add language-specific test fixtures and coverage disclosures.
- Add tests for AI timeout, provider failure, malformed responses, and rate limits.
- Code-split major pages and reduce initial bundle size.
- Validate keyboard navigation, accessibility, and mobile layouts.

### Phase 5 — Release gate
- `npm ci`
- `npm test`
- `npm run lint`
- `npm run build`
- Browser QA on desktop and mobile.
- Verify Vercel environment variables without exposing values.
- Verify backup export/import and existing localStorage data preservation.

## Non-negotiable product rules

- Never label AI inference as a compiler/runtime error.
- Never claim code was executed unless a real, isolated execution service actually ran it.
- Never execute untrusted user code on the web server.
- Never expose provider API keys in client-side code.
- AI review must be user-triggered and clearly disclose that code is sent to the configured provider.
- Keep local analysis available if AI is unavailable.
