![BugBook Brand Banner](public/assets/branding/bugbook-banner.svg)

# BUGBOOK — Understand. Remember. Improve.

> **A Personal Programming Growth System.** · *Don't just fix errors. Understand them, remember them, and stop repeating them.*

BugBook is a local-first Personal Programming Growth System built for beginner programmers and computer science students. It brings together deterministic error explanations, a searchable error reference library, a personal learning journal, debugging notes, mistake pattern analysis, targeted practice, interactive debugging challenges, and beginner lessons in a single unified workspace.

---

## Problem Statement

Beginner programmers frequently encounter cryptic compiler errors, stack traces, and runtime exceptions across Python, Java, JavaScript, C, C++, C#, PHP, Go, and Rust. Official documentation is often terse, and beginners rarely maintain an organized record of what went wrong or why. Without tracking recurring mistakes, students repeat the same indexing, null-reference, scope, borrow-checker, pointer, or syntax bugs across assignments.

BugBook helps students:
- Understand technical error messages in plain English without leaving their study workflow.
- Compare incorrect and corrected code side-by-side with step-by-step fixes.
- Record personal mistakes, fixes, and reusable debugging notes.
- Identify recurring mistake topics and reinforce weak areas through practice and debugging challenges.

---

## Brand Identity & Visual System

### Logo & Visual Assets
BugBook's geometric mark fuses an **abstract bug carapace**, **programming code brackets (`< >`)**, and **open book pages/spine** to represent debugging, code literacy, and cumulative learning growth. All brand assets live under `public/assets/branding/` and `public/favicon.svg`:

- `public/assets/branding/bugbook-logo-horizontal-dark.svg` — Primary horizontal lockup for dark surfaces
- `public/assets/branding/bugbook-logo-horizontal-light.svg` — Horizontal lockup for light surfaces
- `public/assets/branding/bugbook-icon.svg` — Square app emblem (`64x64` viewBox)
- `public/assets/branding/bugbook-icon-compact.svg` — Compact navigation / favicon emblem (`36x36` viewBox)
- `public/assets/branding/bugbook-logo-monochrome.svg` — Single-color mark for print or badges
- `public/assets/branding/bugbook-banner.svg` — Repository hero banner

### Brand Color System

| Role | Color Name | Hex | Usage |
| --- | --- | --- | --- |
| Primary Brand | Electric Purple | `#8B5CF6` | Primary CTAs, active tabs, focus rings, brand accents |
| Secondary Brand | Cyan | `#06B6D4` | Secondary highlights, telemetry accents, code brackets |
| Insight Accent | Amber | `#F59E0B` | Streaks, warning alerts, repeated mistake highlights |
| Success State | Emerald | `#10B981` | Solved bugs, passing arena checks, mastery indicators |
| Error State | Coral | `#F43F5E` | Error traces, incorrect code highlights, destructive confirms |
| Dark Background | Deep Midnight | `#0B1020` | Application canvas, code panels, intro stage |
| Dark Surface | Dark Slate | `#151D30` | Cards, sidebar, modals, elevated containers (`#24314F` borders) |

### Cinematic 7-Second Opening Experience
On first load in a browser session (`bugbook_intro_seen_v1` in `sessionStorage`), BugBook plays an interactive 4-scene CSS/SVG storytelling sequence (`IntroSequence.tsx`):
1. **The Problem (`0–2s`)**: Scattered bugs and recurring error fragments highlight why fixing an error once isn't enough.
2. **The Solution (`2–4s`)**: Errors organize into explanations, journal logs, and detected patterns.
3. **Brand Reveal (`4–6s`)**: The geometric BugBook emblem draws into place with *"Understand. Remember. Improve."*
4. **App Entry (`6–7s`)**: Smooth transition directly into the live Dashboard.

Includes an instant **Skip Intro** button (`Esc` supported), automatic `prefers-reduced-motion` static fallback, configurable motion controls (`Auto`, `Reduced Motion`, `Standard Motion`) and startup visibility toggle in **Settings**, plus a **Replay Intro** trigger.

### Interactive 50-Second Hinglish Product Explainer (`ExplainerStoryboardModal`)
Accessible from **Dashboard**, **Learn Programming**, and **Settings**, the explainer modal walks through 5 timed scenes (50 seconds total) with SVG visual previews, natural Hinglish voiceover narration, on-screen English subtitles, and one-click transcript copying. Because BugBook runs 100% locally in the browser, it presents an interactive storyboard + script rather than synthesizing a binary `.mp4` video file.

---


## v2.4.0 — Smart Code Analysis

- Error message input is optional. Users can submit source code alone for local, rule-based static checks.
- The primary action is now **Analyze Code / Error**.
- Added an explicit **AI Review Code** action in the Error Analyzer. It calls the existing `/api/ai/debug` server endpoint and uses the configured Groq/OpenRouter environment variables; no provider key is exposed to the browser.
- AI review is user-triggered (not automatic). Before submission, the UI explains that code is sent to the BUGBOOK server and configured AI provider; if the primary provider fails, a configured backup may also receive it. Users are warned not to submit passwords, API keys, personal data, or confidential source code.
- AI review failures are shown in the UI without disabling local analysis.
- The UI explicitly states that code is not compiled or executed and that AI suggestions require independent verification.
- Removed the obsolete `ErrorAnalyzerPage.tsx.bak` backup file from the source package.

## Core Modules & Features (v2.4.0)

### 1. Dashboard (`DashboardPage`)
- Branded welcome hero with `WelcomeHeroIllustration`, primary quick actions (`Analyze New Error`, `Add to Journal`, `Explore Error Library`, `Watch Hinglish Explainer`), and live KPIs (Total Errors, Solved Errors, Unsolved Errors, and Unified Learning Streak across Journal, Practice, Arena, Notes, and Revision).
- Real-data **Revision Due Today** inline review card, **Most Repeated Mistakes**, **Topics Studied & Focus Areas**, **Suggested Next Step**, and **Recommended Practice** cards synced with Learning Memory and the Practice Engine.
- Module overview cards for Practice Studio accuracy, Debugging Arena completion, and saved Debugging Notes, plus collapsible 4-step workflow guide, Recent Debugging Activity, Language Distribution, and Weekly Learning Activity charts.

### 2. Error Analyzer (`ErrorAnalyzerPage`)
- Deterministic, rule-based and static code heuristic analyzer supporting **9 active languages** (**Python**, **Java**, **JavaScript**, **C**, **C++**, **C#**, **PHP**, **Go**, **Rust**) with a centralized extension registry for **6 planned languages** (**Kotlin**, **TypeScript**, **Swift**, **Ruby**, **SQL**, **R**). Arbitrary pasted code is never compiled or executed.
- Side-by-side code editor (with line-number gutter up to 1,000 lines and evidenced line highlighting) and error message / stack trace input with quick-load per-language examples.
- Reports honest diagnostic classification tiers (**Pattern Detected**, **Static Analysis Result**, or **Uncertain Diagnosis**) alongside explicit non-compiler-verified disclosure, category distinction clarity, extracted file/line/column evidence, severity, and cross-language switch prompts.
- Surfaces **Similar Mistakes in Your Journal** lookup, a deterministic **Beginner Code Snippet Walkthrough** (line-by-line plain-English explanation with explicit non-compiler disclosure), plain-English 3-depth explanations (`Beginner`, `Intermediate`, `Deep Dive`), incorrect vs. corrected code examples, one-click saving to the Learning Journal or Error Library, and **Add to Revision**.

### 3. Programming Error Library (`ErrorLibraryPage`)
- Curated reference catalog containing **85 curated error entries** across all 9 supported languages (plus user-saved custom entries from Error Analyzer).
- Filterable by search keyword, language, category (`Syntax Errors`, `Runtime Errors`, `Compilation Errors`, `Logical Errors`, `Type Errors`), difficulty (`Beginner`, `Intermediate`, `Advanced`), topic, error type, and `My Saved`.
- Detailed entry pages with definitions, causes, side-by-side code comparisons, prevention tips, linked related errors, and direct **Practice in Analyzer** / **Save to Journal** actions.

### 4. My Learning Journal & Personal Debugging Notes (`JournalPage`)
- **Tagged Error Entries**: Full CRUD journal entries stored in browser `localStorage` with `tags?: string[]` support (comma-separated + quick tags), search, language/category/status/tag filters, detail modal, Solved/Unsolved status toggling, **Add to Revision** scheduling, and confirmation dialogs. Desktop table view (`md+`) paired with responsive card layout on mobile screens.
- **Personal Debugging Notes**: Reusable debugging tips and code snippets that can stand alone or link directly to a saved Learning Journal entry.

### 5. My Progress, Learning Memory & Weekly Report (`ProgressPage`)
- Dynamic statistics computed directly from saved records: total errors, solved/unsolved counts, solving percentage, unified active streak, most-used language, and most common error category.
- **Personal Learning Goals**: Full goal CRUD linked to languages/topics alongside completion tracking.
- **Spaced Revision Queue**: Tracks scheduled errors across `Due`, `Scheduled`, and `Understood` states using configurable cadence intervals (`Intensive`, `Balanced`, `Relaxed`), inline review outcomes (`Needs More Practice`, `Improved`, `Understood`), and a `RevisionStatusChart`.
- **Before-and-After Learning Comparison**: Truthful progression signals computed strictly from saved Journal resolutions, Revision outcome progression, Practice early-vs-recent accuracy (shown once 4+ attempts exist), and Arena retry improvements.
- **My Learning Profile**, **Weekly Learning Report**, and **Achievements** unlocked strictly from real saved user activity.

### 6. Mistake Pattern Detector (`MistakePatternsPage`)
- Rule-based grouping of saved Learning Journal entries into language-specific topics across all 9 active languages.
- Flags repeated mistake signatures (2+ occurrences), visualizes solved vs. unsolved counts per topic, provides topic-specific study recommendations, and links directly to **Practice This Topic**.

### 7. Practice Studio (`PracticePage`)
- Question bank with **127 curated questions** across all 9 supported languages and 5 interactive formats (`Find the Error`, `Predict the Output`, `Choose Correct Code`, `Fill Missing Code`, `Correct the Mistake`).
- Supports 4 study modes: **Recommended Practice** (driven by Mistake Patterns), **Topic Practice**, **Mixed Practice**, and **Revision Practice** (focused on solved journal topics), with session deduplication and explicit `learningObjective` cards. The adaptive sequencer uses the learner’s latest 10 recorded attempts in the selected language/topic to target Beginner (<50%), Intermediate (50–79%), or Advanced (80%+) questions; it changes question order, not the correctness criteria.
- Current bank distribution: Java 30, Python 30, JavaScript 25, and 7 each for C, C++, C#, PHP, Go, and Rust. This is a curated starter bank with expandable topic coverage, not an exhaustive catalogue of every programming concept.

### 8. Optional AI Mentor (`AIMentorPage`)
- Separate AI tutoring workspace for programming concepts, debugging reasoning, and beginner-friendly explanations.
- Uses a server-side Vercel Function at `/api/ai/mentor`; Groq is tried first and OpenRouter is used as a fallback when configured.
- API keys are read only from server environment variables and are never included in the client bundle. Requests have message-size/history limits and a best-effort per-instance rate limit.
- AI Mentor is optional. If neither provider is configured or providers are unavailable, local BUGBOOK modules remain usable. AI output is advisory and does not compile or execute code.

### 9. Debugging Arena (`DebuggingArenaPage`)
- Interactive debugging challenge workspace featuring **18 challenges** (**6 Java**, **6 Python**, **6 JavaScript**) across Easy, Medium, and Hard difficulty levels.
- Includes progressive hints (up to 3 per challenge), editable fix workspace, deterministic solution validation against curated checks, line-by-line feedback, reference solutions, and topic performance stats.

### 10. Learn Programming & Structured Learning Paths (`LearnPage`)
- **5 beginner-friendly lessons** covering Java, Python, JavaScript, Understanding Programming Errors, and Debugging Fundamentals with interactive quizzes.
- **Structured Learning Paths**: Beginner → Intermediate → Advanced tracks across all **9 active languages** with self-check prompts, checkpoint completion persistence, and direct links to topic practice and related library errors.

### 11. Global Header Search, Notifications & Settings (`TopHeader`, `SettingsPage`)
- Expanded global search across Error Library, User-Saved Errors, Learning Journal, Debugging Notes, Lessons, Practice Topics, Practice Questions, and Learning Paths (accessible on both desktop and expandable mobile search bar).
- Data-driven learning reminders including due Spaced Revision items.
- **Dark / Light / System** theme preference, **Motion Preference** (`Auto`, `Reduced Motion`, `Standard Motion`), **Spaced Revision Cadence**, startup intro toggle, default & focus language preferences, **Reset Settings to Defaults**, starter sample entries loader, full **v2.1.0** JSON backup export/import (Merge or Replace mode with duplicate & link sanitization), and clear-all-data confirmation.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide React**
- **Browser `localStorage`** for core learning data (core modules need no backend/API keys); optional AI Mentor runs through a Vercel serverless function

---

## Project Architecture & Folder Structure

```text
api/
└── ai/mentor.ts                   # Groq-first / OpenRouter-fallback server-side AI endpoint
public/
├── favicon.svg
└── assets/branding/
    ├── bugbook-banner.svg
    ├── bugbook-icon-compact.svg
    ├── bugbook-icon.svg
    ├── bugbook-logo-horizontal-dark.svg
    ├── bugbook-logo-horizontal-light.svg
    └── bugbook-logo-monochrome.svg
src/
├── components/
│   ├── BrandIllustrations.tsx      # Custom SVG feature & empty-state illustrations
│   ├── BugBookLogo.tsx             # Geometric SVG mark (icon, horizontal, compact, monochrome)
│   ├── Charts.tsx                  # Solved, language, category, weekly activity & revision charts
│   ├── CodeBlock.tsx               # Lightweight syntax-highlighted code viewer with copy button
│   ├── ConfirmDialog.tsx           # Reusable accessible confirmation dialog
│   ├── DebuggingNoteModal.tsx      # Create/Edit modal for personal debugging notes
│   ├── ExplainerStoryboardModal.tsx# Interactive 50s Hinglish product explainer storyboard & script
│   ├── IntroSequence.tsx           # 7-second 4-scene opening sequence with reduced-motion support
│   ├── JournalEntryModal.tsx       # Create/Edit modal for tagged learning journal entries
│   ├── LanguageBadge.tsx           # Centralized language monogram badge & searchable tier selector
│   ├── Sidebar.tsx                 # Desktop fixed sidebar + mobile drawer navigation
│   ├── ToastContainer.tsx          # Ephemeral notification toasts
│   └── TopHeader.tsx               # Expanded global search, notifications, theme toggle, profile menu
├── data/
│   ├── debuggingChallenges.ts      # 18 debugging challenges (6 Java, 6 Python, 6 JavaScript)
│   ├── errorLibrary.ts             # Aggregates 85 curated errors from src/languages/registry.ts
│   ├── explainerStoryboard.ts      # 5-scene 50s Hinglish voiceover & English subtitle script
│   ├── learningPaths.ts            # Structured Beginner-to-Advanced tracks across 9 languages
│   ├── lessons.ts                  # 5 beginner programming & debugging lessons with quizzes
│   ├── practiceQuestions.ts        # Combined 127-question bank across 9 languages & 5 formats
│   └── extendedPracticeQuestions.ts# Extra topic drills for the six smaller language banks
├── languages/
│   ├── ADDING_A_LANGUAGE.md        # Step-by-step guide to adding or activating a language module
│   ├── helpers.ts                  # Shared static syntax heuristic utilities
│   ├── registry.ts                 # Single source of truth for supported & planned language modules
│   ├── types.ts                    # LanguageModuleDefinition contract & static check types
│   └── modules/                    # Per-language rules, static checks, examples & library entries
│       ├── python.ts, java.ts, javascript.ts, c.ts, cpp.ts, csharp.ts, php.ts, go.ts, rust.ts
│       └── planned.ts              # Metadata definitions for Kotlin, TypeScript, Swift, Ruby, SQL, R
├── pages/
│   ├── DashboardPage.tsx
│   ├── DebuggingArenaPage.tsx
│   ├── ErrorAnalyzerPage.tsx
│   ├── ErrorLibraryPage.tsx
│   ├── JournalPage.tsx
│   ├── LearnPage.tsx
│   ├── MistakePatternsPage.tsx
│   ├── AIMentorPage.tsx
│   ├── AdvancedDebuggingLabPage.tsx
│   ├── PracticePage.tsx
│   ├── ProgressPage.tsx
│   └── SettingsPage.tsx
├── services/
│   └── aiProvider.ts               # Local rule-based provider metadata & optional server proxy adapter
├── types/
│   └── bugbook.ts                  # Shared TypeScript interfaces and union types
├── utils/
│   ├── arenaStorage.ts             # Debugging Arena attempt persistence & summary stats
│   ├── arenaValidator.ts           # Deterministic rule-based challenge validation
│   ├── codeExplainer.ts            # Deterministic beginner line-by-line code walkthrough
│   ├── errorMatcher.ts             # Pattern & code-heuristic error matching engine
│   ├── explanationEngine.ts        # 3-depth (Beginner / Intermediate / Deep Dive) explanation builder
│   ├── exportImport.ts             # v2.1.0 JSON backup export & backward-compatible import validation
│   ├── id.ts                       # Collision-safe unique ID generation
│   ├── introSession.ts             # Intro visibility, system theme & reduced-motion resolution
│   ├── journalStorage.ts           # Journal, tags, settings, quiz, and notification persistence
│   ├── learningMemoryStorage.ts    # Learning goals, spaced revision queue, path steps & before/after metrics
│   ├── learningProfile.ts          # Personal learning profile, milestones & weekly reports
│   ├── libraryStorage.ts           # Custom user-saved Error Library persistence
│   ├── mistakePatterns.ts          # Topic classification & repeated mistake detector
│   ├── notesStorage.ts             # Debugging notes persistence
│   ├── practiceEngine.ts           # Personalized practice selector & answer evaluator
│   ├── practiceStorage.ts          # Practice attempt persistence & topic accuracy stats
│   ├── searchFilter.ts             # Expanded global and per-page search/filter helpers
│   ├── stackTraceParser.ts         # Deterministic multi-language stack trace frame parser
│   └── statistics.ts               # Journal statistics, unified streaks, and achievement calculations
├── App.tsx                         # Root application shell and cross-module state synchronization
├── index.css                       # Tailwind CSS v4 setup, brand keyframes, reduced-motion & focus styles
└── main.tsx                        # React entry point
```

### Advanced Debugging Lab (`AdvancedDebuggingLabPage`)
- Dedicated code-review workspace for all 9 active languages: Java, Python, JavaScript, C, C++, C#, PHP, Go, and Rust.
- Accepts pasted code (up to 20,000 characters), requests AI-assisted findings, likely locations, root-cause explanations, a complete suggested correction, and tests to run.
- Uses Groq first and OpenRouter as fallback when configured, through the server-side `/api/ai/debug` endpoint. API keys remain server-side. Code is sent to the server and provider(s) only after the user clicks review; the UI discloses this routing and warns against submitting secrets, personal data, or confidential code.
- Includes a small offline pattern-check fallback for selected common array-boundary mistakes. Offline checks are intentionally limited and never claim the full program is correct.
- Clearly labels AI review as text analysis, not compiler or runtime verification. No user code is executed by this feature.

---

## Local Setup & Scripts (macOS / Linux / Windows)

### Prerequisites
- **Node.js 20 LTS or newer** (includes `npm`). On **macOS**, verify with `node -v` in **Terminal**, or install via `brew install node` / [nodejs.org](https://nodejs.org/).

### Running Locally on macOS (from the ZIP or Repository)

1. **Unzip & open the project folder in Terminal**

   ```bash
   unzip bugbook-transformed.zip -d bugbook-app
   cd bugbook-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the frontend development server (runs on port 3000)**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in Safari, Chrome, or Arc. The optional Vercel AI function is not emulated by Vite; to test `/api/ai/mentor` locally, install the Vercel CLI and run `vercel dev` after setting the provider keys in a local `.env` file (never commit that file).

4. **Run automated tests**

   ```bash
   npm test -- --run
   ```

5. **Type-check & build for production**

   ```bash
   npm run lint
   npm run build
   ```

   To preview the production build locally: `npm run preview`.

---

## Deploying to Vercel

The core app is a client-side React + Vite application. The optional AI Mentor and Advanced Debugging Lab use Vercel serverless functions under `api/`; the app works without AI keys:

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Vercel**: Connect your repository, use the Vite preset (`npm run build` → `dist`), and keep the included `vercel.json` SPA rewrite. Vercel automatically deploys the `api/` function.
- **AI environment variables (optional)**: Add `GROQ_API_KEY` and/or `OPENROUTER_API_KEY` in Vercel → Project → Settings → Environment Variables. Optional model overrides: `GROQ_MODEL` (default `openai/gpt-oss-20b`) and `OPENROUTER_MODEL` (default `openrouter/free`). Set `APP_URL` to the deployed site URL. Redeploy after changing variables. Never put API keys in `VITE_*` variables or commit them to Git.
- **Netlify**: Set Build command to `npm run build` and Publish directory to `dist`.

---

## Browser LocalStorage Keys & Backup Schema

BugBook stores all user data locally in the browser across the following keys:

| Key | Purpose |
| --- | --- |
| `bugbook_journal_entries_v1` | Saved Learning Journal error entries (including optional `tags`) |
| `bugbook_debugging_notes_v1` | Personal debugging notes and optional journal entry links |
| `bugbook_practice_history_v1` | Practice Studio question attempts (capped at 500 records) |
| `bugbook_arena_history_v1` | Debugging Arena challenge submissions (capped at 500 records) |
| `bugbook_completed_quizzes_v1` | Completed lesson quiz scores and completion timestamps |
| `bugbook_read_notifications_v1` | Dismissed/read learning reminder IDs |
| `bugbook_saved_library_errors_v1` | Custom analyzed errors saved by the user to Error Library |
| `bugbook_learning_memory_v1` | Personal learning goals, spaced revision queue, completed path steps, studied topics, and event log |
| `bugbook_settings_v1` | Display name, theme (`dark` / `light` / `system`), motion preference, revision cadence, intro startup flag, and language preferences |

Exporting from **Settings → Export Full Backup JSON** creates a versioned backup (`"version": "2.1.0"`) containing entries, notes, practice history, arena history, completed quizzes, saved library errors, learning memory, and settings. Importing supports both **Merge** (skipping duplicates and remapping linked note IDs) and **Replace** modes. Legacy v1 arrays and v2.0.0 backups are also accepted cleanly during import.

---

## Current Limitations

- **Local Browser Persistence Only**: Learning data lives inside the current browser's `localStorage` on the current device. Clearing browser storage removes data unless a JSON backup was exported beforehand, and there is no cloud account sync across browsers or devices. AI conversation history is held in page memory and is not saved to the Learning Journal automatically.
- **No Code Execution Sandbox**: Error Analyzer, Beginner Code Snippet Walkthrough, Debugging Arena, and Advanced Debugging Lab do not compile or run submitted code. The Debugging Lab provides AI-assisted text review and limited offline pattern checks; AI suggestions must be verified with a real compiler and tests. AI Mentor can explain pasted code when configured, but does not execute it. Unfamiliar stack traces or highly custom code return an honest `Uncertain Diagnosis` asking for more context rather than guessing.
- **Optional AI Provider Quotas**: Groq and OpenRouter free availability, model access, and request quotas are controlled by those providers and may change. The endpoint applies input limits and a best-effort in-memory rate limit; production deployments with public traffic should add a durable rate limiter/WAF or authenticated usage controls before exposing AI at scale.
- **Interactive Explainer Storyboard (No Binary MP4 File)**: The 50-second Hinglish Product Explainer renders an interactive 5-scene storyboard, synchronized English subtitles, and copyable voiceover script inside the app rather than synthesizing a downloadable `.mp4` video file locally.
- **Language Scope by Module**: Error Analyzer, Error Library, Structured Learning Paths, Practice Studio, Journal, Notes, Mistake Patterns, Statistics, Learning Memory, Learning Profile, Weekly Report, and JSON Backup support **Python, Java, JavaScript, C, C++, C#, PHP, Go, and Rust**. Planned languages (**Kotlin, TypeScript, Swift, Ruby, SQL, R**) remain disabled until rules and tests are implemented. Lesson quizzes and Debugging Arena challenges currently focus on **Java, Python, and JavaScript**.
