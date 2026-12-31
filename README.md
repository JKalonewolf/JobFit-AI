# JobFit AI

Turn a job description into a personalised job-readiness plan. Built for Indian fresh graduates and early-career job seekers preparing for campus placements, internships, and off-campus roles.

## Preview

![JobFit AI interface preview](docs/jobfit-ai-preview.png)

## Why JobFit AI?

Applying to dozens of roles with one generic resume makes it hard to tell what a specific employer actually expects. JobFit AI compares a pasted resume against a job description to highlight matching skills, missing or weakly evidenced skills, honest resume improvement tips, and role-specific interview preparation questions.

## Features

### Implemented (Current MVP)

- **Responsive SaaS interface:** Sticky navigation header with mobile drawer, hero section, 3-step *How it works* guide, dual-pane analysis workspace, structured results view, *About* section, and privacy/disclaimer footer.
- **Input validation & limits:** Plain-text paste areas for resume (max `25,000` characters) and job description (max `20,000` characters), live word and character counters, `Clear` / `Reset` controls, duplicate-submission guard, and server-side request validation (`120,000`-byte body cap, `Content-Type` enforcement).
- **Deterministic matching engine (`85` canonical skills):** Boundary-aware regex extraction across 9 categories (`programming`, `web-mobile`, `data`, `cloud-devops`, `cs-fundamentals`, `testing`, `tools`, `business`, `soft-skills`) that avoids common false substring matches (e.g., `Java` vs `JavaScript`, `Git` vs `GitHub`, `SQL` vs `NoSQL`/`MySQL`, `CSS` vs `Tailwind CSS`, `React` vs `React Native`).
- **Explainable indicative scoring:**
  - Formula: `round((matchedJobSkills / totalIdentifiedJobSkills) * 100)`
  - When zero catalogued skills are detected in the job description, returns `null` (displayed as `— / 100`) instead of fabricating a score.
- **Evidence-based suggestions & gap-first interview prep:** Grounded strictly in the submitted text without inventing candidate qualifications. Prioritises missing job-description skills first for interview preparation.
- **Server-side Gemini integration with automatic deterministic fallback:** Uses Google's official `@google/genai` SDK (`client.interactions.create`) when `GEMINI_API_KEY` and `GEMINI_MODEL` are configured server-side, with `store: false`, `automatic_continuation: false`, `retries: { strategy: "none" }`, `max_output_tokens: 2048`, a `15,000 ms` timeout (`AbortController`), strict JSON schema & output validation, and automatic fallback to deterministic matching on missing config, timeout, invalid output, or provider errors.
- **Source transparency & safe diagnostics:** Clearly labels whether results came from `Gemini AI (validated)` or `Deterministic fallback`. Server-side error classification (`classifyGeminiError`) allows only safe metadata (`errorClass`, `category`, `httpStatus`, allowlisted `providerCode`) and never exposes internal diagnostics in HTTP responses.
- **Automated tests:** `22` unit and route-handler tests (`11` deterministic analysis + `11` Gemini/fallback/security) using Node.js's built-in `node:test` runner.

### Planned / Future Features (Not Yet Implemented)

- PDF and DOCX resume upload and parsing
- User accounts, saved analysis history, and progress tracking
- Expanded non-IT and role-specific skill taxonomies and interview prompt templates
- Stable live Gemini AI verification across varying provider capacity conditions
- Cloud deployment and CI/CD setup
- Minor UI polish (singular `"1 tip"` label for single-suggestion edge cases, updated present-tense copy in *About*)

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack)
- **UI:** React `19.3.1`, TypeScript `5.9.3` (`strict: true`), Tailwind CSS `4.3.3`
- **AI SDK:** `@google/genai` `3.12.0` (official SDK; server-only)
- **Linting:** ESLint `10.17.0` (`eslint-config-next`)
- **Testing:** Node.js built-in `node:test` and `node:assert/strict`
- **Package manager:** `npm`

## Project Structure

```text
docs/
  jobfit-ai-preview.png       # Full-page UI preview screenshot
src/
  app/
    api/analyze/route.ts      # POST /api/analyze server route (Cache-Control: no-store)
    globals.css               # Tailwind v4 theme tokens and base styles
    layout.tsx                # Root layout, metadata, and Geist fonts
    page.tsx                  # Main landing & workspace page
  components/
    AboutSection.tsx
    AnalysisWorkspace.tsx     # Input form, validation, fetch, loading guard
    Footer.tsx                # Privacy notice and analysis disclaimer
    Header.tsx                # Sticky header and responsive mobile menu
    Hero.tsx
    HowItWorks.tsx
    Icons.tsx                 # Inline SVG icons
    ResultsPreview.tsx        # Score, skills, suggestions, interview prompts
  lib/analysis/
    engine.ts                 # Pure deterministic matching & scoring engine
    gemini.ts                 # Server-only Gemini service, validation & fallback
    skills.ts                 # 85-skill taxonomy & boundary-aware extractor
    types.ts                  # Shared request/response TypeScript types
    validation.ts             # Input validation & size limits
tests/
  analysis.test.ts            # Deterministic analysis & route validation tests
  gemini.test.ts              # Mocked Gemini, fallback, timeout & security tests
.env.example                  # Blank environment variable template
```

## API Overview

### `POST /api/analyze`

**Request body (`application/json`):**

```json
{
  "resumeText": "Plain-text resume content (required, max 25,000 chars)",
  "jobDescription": "Plain-text job description (required, max 20,000 chars)"
}
```

**Success response (`200 OK`, `Cache-Control: no-store`):**

```json
{
  "matchScore": 63,
  "matchingSkills": ["Communication", "Microsoft Excel", "Power BI", "SQL", "Stakeholder Management"],
  "missingSkills": ["Data Analysis", "Documentation & Technical Writing", "Problem Solving"],
  "improvementSuggestions": ["..."],
  "interviewQuestions": ["..."],
  "analysisMethod": "deterministic-keyword-matching",
  "fallbackUsed": true,
  "fallbackReason": "not-configured",
  "scoreBreakdown": {
    "matchedCount": 5,
    "requiredSkillCount": 8,
    "formula": "round((matchedJobSkills / totalIdentifiedJobSkills) * 100)",
    "limitations": "..."
  },
  "disclaimer": "..."
}
```

- `analysisMethod` is `"gemini"` when a validated Gemini response completes, or `"deterministic-keyword-matching"` otherwise.
- `fallbackReason` (when `fallbackUsed` is `true`) is one of `"not-configured"`, `"timeout"`, `"invalid-response"`, or `"api-error"`.
- Error responses (`400`, `413`, `415`) return structured JSON (`{ error, fieldErrors }`) without echoing user input.

## Getting Started

### Prerequisites

- Node.js (tested with `v24.18.0`; built-in `node:test` and TypeScript execution require a recent Node.js release)
- `npm`

### 1. Install dependencies

```bash
npm install
```

### 2. Configure optional Gemini environment variables

Copy `.env.example` to `.env.local` and fill in your own server-side values if you want to enable Gemini AI analysis:

```env
GEMINI_API_KEY=
GEMINI_MODEL=
```

- Both variables are read **exclusively on the server** inside `src/lib/analysis/gemini.ts`. Never prefix them with `NEXT_PUBLIC_`.
- If either variable is blank or unavailable, JobFit AI automatically runs in deterministic fallback mode.
- Never commit `.env.local`, `.next/`, or `node_modules/` — all are excluded by `.gitignore`.

### 3. Run locally

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & server
npm run build
npm run start
```

### 4. Verify & test

```bash
# Run all 22 automated unit and route tests
node --test --test-reporter=spec tests/analysis.test.ts tests/gemini.test.ts

# Lint and TypeScript checks
npm run lint
npx tsc --noEmit
```

## Privacy & Limitations

- **In-memory processing only:** No database, no user accounts, no file uploads, no external analytics, and no `localStorage` / `sessionStorage` persistence. Reloading the page clears all inputs and results.
- **No sensitive logging:** Application code does not log resume text, job descriptions, prompts, API keys, or raw model responses.
- **Gemini interaction storage disabled:** Requests explicitly pass `store: false`.
- **Not an ATS or hiring predictor:** Scores are indicative estimates only — not an official ATS score, recruiter pass-rate, or hiring probability. Always verify suggestions against genuine experience and never invent qualifications.
