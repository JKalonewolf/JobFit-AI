# JobFit AI

**Understand the job. Improve your application. Prepare with confidence.**

Turn a job description into a personalised job-readiness plan. Built for Indian fresh graduates and early-career job seekers preparing for campus placements, internships, and off-campus roles.

> **Project status:** Working local MVP. The current demonstration runs reliably with deterministic keyword matching. Live Gemini generation is integrated server-side with automatic fallback, but the latest controlled live test returned an upstream HTTP `503` (`server-error`); live availability is not guaranteed.

## Preview

![JobFit AI interface preview](docs/jobfit-ai-preview.png)

## The Problem

Early-career candidates often apply to dozens of roles using a single generic resume. Without a clear view of what an employer is asking for, it is hard to spot which skills are already evidenced, which requirements are missing, or what to revise before an interview.

JobFit AI compares pasted resume text against a target job description and turns it into practical, honest, role-focused preparation guidance.

## Features

### Implemented (Current MVP)

- **Responsive SaaS interface:** Sticky navigation header with mobile drawer, hero section, 3-step *How it works* guide, dual-pane analysis workspace, structured results view, *About* section, and privacy/disclaimer footer.
- **Input validation & size limits:** Plain-text paste areas for resume (max `25,000` characters) and job description (max `20,000` characters), live word and character counters, `Clear` and `Reset` controls, duplicate-submission guard, loading state, and server-side validation (`120,000`-byte request-body cap and `Content-Type: application/json` enforcement).
- **Deterministic skill-matching engine (`85` canonical skills):** Boundary-aware regex extraction across 9 categories (`programming`, `web-mobile`, `data`, `cloud-devops`, `cs-fundamentals`, `testing`, `tools`, `business`, `soft-skills`) designed to avoid false substring matches (e.g., `Java` vs `JavaScript`, `Git` vs `GitHub`, `SQL` vs `NoSQL`/`MySQL`, `CSS` vs `Tailwind CSS`, `React` vs `React Native`).
- **Explainable indicative scoring:** Calculates keyword overlap when recognised job skills are present and returns `null` (displayed as `— / 100`) when no catalogued skills are found.
- **Evidence-based suggestions & gap-first interview prep:** Grounded strictly in the submitted text without inventing candidate qualifications. Interview questions prioritise missing job-description skills first.
- **Server-side Gemini integration with deterministic fallback:** Uses Google's official `@google/genai` SDK (`client.interactions.create`) when configured server-side, with strict schema/output validation and automatic deterministic fallback on missing configuration, timeout, invalid output, or provider errors.
- **Source transparency & safe diagnostics:** Clearly labels whether output came from `Gemini AI (validated)` or `Deterministic fallback`. Internal error classification (`classifyGeminiError`) allows only sanitized metadata (`errorClass`, `category`, `httpStatus`, allowlisted `providerCode`) server-side and never exposes internal diagnostics in public HTTP responses.
- **Automated tests:** `22` unit and route-handler tests (`11` deterministic analysis + `11` mocked Gemini, fallback, and security tests) using Node.js's built-in `node:test` runner.
- **No data retention:** No database, user accounts, file uploads, saved analysis history, or external analytics.

### Planned / Future Features (Not Yet Implemented)

- PDF and DOCX resume upload and parsing
- User accounts, saved job applications, and progress tracking
- Expanded role-specific and non-IT skill taxonomies, synonym handling, and tailored interview prompt templates
- Stable live Gemini AI verification across varying provider capacity conditions
- Subscription billing and payment integration (pending pricing validation)
- Production cloud deployment, monitoring, and CI/CD setup
- Minor UI polish (singular `"1 tip"` label for single-suggestion edge cases and present-tense wording in *About*)

## Scoring Formula & Limitations

When one or more catalogued skills are identified in the job description:

```text
round((matchedJobSkills / totalIdentifiedJobSkills) * 100)
```

If zero catalogued skills are detected in the job description, `matchScore` is `null` and the interface displays `— / 100` rather than inventing a numeric score.

> **Important:** This is an indicative keyword-overlap estimate based on the current `85`-skill taxonomy (or a validated Gemini assessment when available). It is **not** an official ATS score, a measure of overall candidate quality, a hiring-probability estimate, or a guarantee of selection. Unrecognised skills, niche tools, and synonyms outside the taxonomy may be missed.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) `16.5.3` (App Router, Turbopack)
- **UI:** [React](https://react.dev/) `19.3.1`, [TypeScript](https://www.typescriptlang.org/) `5.9.3` (`strict: true`), [Tailwind CSS](https://tailwindcss.com/) `4.3.3`
- **AI SDK:** [`@google/genai`](https://www.npmjs.com/package/@google/genai) `3.12.0` (official SDK; server-only)
- **Linting:** ESLint `10.17.0` (`eslint-config-next` `16.5.3`)
- **Testing:** Node.js built-in `node:test` and `node:assert/strict` (tested on Node.js `v24.18.0`)
- **Package manager:** `npm`

Versions reflect the inspected project environment and may change as the project evolves.

## Project Structure

```text
docs/
  jobfit-ai-preview.png       # Full-page UI preview screenshot
src/
  app/
    api/analyze/route.ts      # POST /api/analyze server route (Cache-Control: no-store)
    globals.css               # Tailwind v4 theme tokens and base styles
    layout.tsx                # Root layout, metadata, and Geist fonts
    page.tsx                  # Main landing page and analysis workspace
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

- `analysisMethod` is `"gemini"` when a validated Gemini response completes (`status === "completed"`), or `"deterministic-keyword-matching"` otherwise.
- `fallbackReason` (present when `fallbackUsed` is `true`) is one of `"not-configured"`, `"timeout"`, `"invalid-response"`, or `"api-error"`.
- Validation and request errors (`400`, `413`, `415`) return structured JSON (`{ error, fieldErrors }`) without echoing user input.

### Gemini Integration & Hardening Details

- Reads `GEMINI_API_KEY` and `GEMINI_MODEL` exclusively on the server inside `src/lib/analysis/gemini.ts` (never exposed via `NEXT_PUBLIC_`).
- Calls `client.interactions.create()` with `store: false`, `automatic_continuation: false`, `retries: { strategy: "none" }`, `max_output_tokens: 2048`, and a `15,000 ms` timeout backed by `AbortController` and safe late-rejection handling.
- Validates all untrusted model output (JSON syntax, types, array/string limits, score range `0–100` or `null`, count consistency, `status === "completed"`, and explicit rejection of unsupported ATS/hiring-probability guarantees).
- Latest controlled live test returned upstream HTTP `503` (`server-error`), cleanly triggering deterministic fallback in `817 ms` without exposing internals.

## Getting Started

### Prerequisites

- Node.js compatible with Next.js `16.5.3` (tested on `v24.18.0`; built-in `node:test` with native TypeScript execution requires a modern Node.js release)
- `npm`

### 1. Install dependencies

```bash
npm install
```

### 2. Configure optional Gemini environment variables

The deterministic analysis engine works without any API credentials. To enable optional server-side Gemini integration, copy `.env.example` to `.env.local` and fill in your own values locally:

```env
GEMINI_API_KEY=
GEMINI_MODEL=
```

- Never commit `.env.local`, paste API keys into issues or chats, or expose credentials via `NEXT_PUBLIC_` variables.
- `.gitignore` excludes `.env*` (including `.env.local`), `.next/`, `node_modules/`, and `*.tsbuildinfo`, while allowing `.env.example`.

### 3. Run locally

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & server (http://localhost:3000 unless a different port is specified)
npm run build
npm run start
```

### 4. Deterministic demo mode (no Gemini calls)

To run a local demo that avoids calling Gemini without editing `.env.local`, pass whitespace-only process-level overrides before launching the server. In PowerShell:

```powershell
$env:GEMINI_API_KEY = " "
$env:GEMINI_MODEL = " "
npm run start
```

*(Using `" "` rather than `""` prevents PowerShell from deleting the environment variable, ensuring `.env.local` does not override it. The server trims whitespace to empty and selects the deterministic fallback path.)*

To clear those overrides from the current PowerShell session after stopping the server:

```powershell
Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue
Remove-Item Env:GEMINI_MODEL -ErrorAction SilentlyContinue
```

## How to Use

1. Paste plain-text resume content into the **Resume text** field.
2. Paste the target posting into the **Job description** field.
3. Check the live word and character counts and any validation feedback.
4. Click **Analyse**.
5. Review the indicative score, matching skills, and missing skills.
6. Use the improvement suggestions to strengthen your resume with truthful evidence.
7. Practise with the gap-prioritised interview questions.

Use synthetic data for public demos. Do not enter sensitive personal IDs or confidential information into an unreviewed or experimental deployment.

## Tests and Quality Checks

```bash
# Run all 22 automated unit and route tests
node --test --test-reporter=spec tests/analysis.test.ts tests/gemini.test.ts

# Lint and TypeScript type checks
npm run lint
npx tsc --noEmit
```

## Privacy and Security Notes

- No database or user-account system.
- No saved analysis history and no `localStorage` / `sessionStorage` persistence (reloading clears inputs and results).
- No resume or job-description file storage or external analytics.
- No application-level logging of resume text, job descriptions, prompts, API keys, or raw model responses.
- All `POST /api/analyze` responses return `Cache-Control: no-store`.
- Gemini requests explicitly set `store: false`.
- Gemini credentials are read server-side only and are never sent to browser code.
- Untrusted model output is strictly validated before acceptance, with deterministic fallback on any failure.

These are implementation characteristics, not a claim of an independent security audit, formal privacy certification, or production compliance review. Review applicable privacy, security, and data-protection obligations before any public launch.

## Current Limitations

- Skill recognition is limited to the current `85`-skill taxonomy; unlisted skills, niche tools, and nuanced experience may be missed.
- Match scores measure recognised keyword overlap only (or validated model output when live Gemini is available).
- Resume input is plain text only; PDF/DOCX parsing is not implemented.
- User accounts, saved applications, progress tracking, payments, and subscriptions are not implemented.
- Live Gemini availability is not guaranteed; the latest controlled live test returned HTTP `503`.
- The application is currently run locally; public cloud deployment is not yet configured.

## Product and Business Direction

The proposed business model is **freemium**, subject to customer validation:

| Offering | Proposed value |
|----------|----------------|
| Free | Limited analyses and core skill-gap feedback |
| Pro | More analyses, deeper guidance, interview preparation, and future saved-application features |
| College / placement-cell plan | Institutional access and appropriate aggregate placement-readiness insights |

An initial Pro pricing hypothesis is **₹199 per month** (unvalidated). Institutional pricing would be tested with pilot partners. Potential payment providers for an India-focused launch include Razorpay and Cashfree, subject to technical, commercial, recurring-payment, refund, and compliance evaluation. **No payment gateway is currently integrated.**

### Validation Priorities

1. Interview job seekers to understand their existing application workflow.
2. Observe whether users can complete their first analysis smoothly.
3. Measure whether skill gaps and suggestions are useful and actionable.
4. Measure repeat usage across multiple job descriptions.
5. Test willingness to pay before implementing subscriptions.
6. Explore small college or placement-cell pilots.

## Contributing

This is an early-stage MVP. Before proposing changes:

1. Describe the problem and intended user benefit.
2. Keep changes narrowly scoped.
3. Add or update tests for changed behaviour.
4. Run the test, lint, type-check, and build commands.
5. Never include credentials, private resumes, or personal data in commits or test fixtures.

Contribution guidelines and issue templates can be added as the repository matures.

## License

No license has been specified yet. Unless a license is added to the repository, do not assume that the code is available for reuse, modification, or redistribution.
