# JobFit AI

**Understand the job. Improve your application. Prepare with
confidence.**

JobFit AI is an early-stage career-readiness MVP for fresh graduates and
early-career job seekers. It helps candidates compare a resume with a
target job description, identify recognised skill matches and gaps,
improve their application, and prepare for interviews.

> **Project status:** Working local MVP. The current demonstration uses
> deterministic keyword matching. Live Gemini generation is integrated
> server-side but has returned an upstream HTTP 503 in the latest
> controlled test; live availability is not guaranteed.

## The problem

Early-career candidates often apply to multiple roles using a generic
resume. They may not know which requirements are already evidenced in
their resume, which skills are missing, or how to prepare for a specific
interview.

JobFit AI turns a job description into practical, role-focused
preparation guidance.

## What it does

1.  Accepts pasted resume text and a job description.
2.  Validates the input and enforces size limits.
3.  Identifies skills using a curated taxonomy of 85 canonical skills
    across nine categories.
4.  Calculates an **indicative keyword-overlap score** when recognised
    job skills are found.
5.  Lists matching and missing skills.
6.  Provides resume-improvement suggestions.
7.  Generates interview-preparation questions, prioritising identified
    gaps.
8.  Handles job descriptions with no recognised catalogue skills without
    inventing a numeric score.

### Important scoring limitation

The score is calculated as:

``` text
round((matched recognised job skills / total recognised job skills) * 100)
```

If no recognised catalogue skills are detected in the job description,
the score is `null` and the interface displays an unavailable score.

This is a keyword-overlap indicator based on the current skill taxonomy.
It is **not** an official ATS score, a measure of overall candidate
quality, a hiring-probability estimate, or a guarantee of selection.
Unrecognised skills and synonyms may be missed.

## Current features

-   Responsive landing page and analysis workspace.
-   Plain-text resume and job-description input.
-   Live word and character counts.
-   Clear and reset controls.
-   Client-side and server-side validation.
-   Resume limit: 25,000 characters.
-   Job-description limit: 20,000 characters.
-   Request-body limit: 120,000 bytes.
-   Deterministic skill matching and explainable score breakdown.
-   Matching skills, missing skills, improvement suggestions, and
    interview questions.
-   Server-side Gemini integration with structured-output validation and
    deterministic fallback.
-   No database, user accounts, uploaded-file storage, or saved analysis
    history in the current MVP.

## Technology stack

-   [Next.js](https://nextjs.org/) 16.5.3
-   [React](https://react.dev/) 19.3.1
-   [TypeScript](https://www.typescriptlang.org/) 5.9.3
-   [Tailwind CSS](https://tailwindcss.com/) 4.3.3
-   [`@google/genai`](https://www.npmjs.com/package/@google/genai)
    3.12.0
-   Node.js
-   Node's built-in test runner

Versions describe the inspected project environment and may change as
the project evolves.

## Getting started

### Prerequisites

-   Node.js compatible with the project's Next.js version.
-   npm.

### Install dependencies

``` bash
npm install
```

### Configure optional Gemini integration

The deterministic analysis engine can be used without Gemini
credentials.

To enable the optional server-side Gemini integration, create a local
`.env.local` file in the project root:

``` env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=your_supported_model_name
```

Replace the placeholders locally. Never commit `.env.local`, paste API
keys into issues or chats, or expose the key through a `NEXT_PUBLIC_`
variable. Keep credentials server-side only.

The project `.gitignore` excludes `.env*`. If you add a safe example
configuration file in the future, ensure it contains placeholders only
and is explicitly allowed by `.gitignore`.

### Run the development server

``` bash
npm run dev
```

Open <http://localhost:3000>.

### Build and run production mode

``` bash
npm run build
npm run start
```

Open <http://localhost:3000>, unless a different port is configured.

## Deterministic demo mode

For a demo that does not attempt to call Gemini, set blank process-level
overrides before starting the server. In PowerShell:

``` powershell
$env:GEMINI_API_KEY = " "
$env:GEMINI_MODEL = " "
npm run dev
```

The application should use the deterministic fallback path. These are
process-local overrides; do not edit or display `.env.local` to prepare
a demo.

To remove the overrides from the current PowerShell session after
stopping the server:

``` powershell
Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue
Remove-Item Env:GEMINI_MODEL -ErrorAction SilentlyContinue
```

## Tests and quality checks

Run the automated tests:

``` bash
node --test tests/analysis.test.ts tests/gemini.test.ts
```

Run linting:

``` bash
npm run lint
```

Run TypeScript type checking:

``` bash
npx tsc --noEmit
```

Create a production build:

``` bash
npm run build
```

The latest recorded project verification reported **22 passing tests**,
successful linting, successful TypeScript checking, and a successful
production build. Re-run these commands against the current checkout to
verify its present state.

## Example workflow

1.  Paste a fictional or consented resume into the resume field.
2.  Paste the job description into the job-description field.
3.  Review the input counts and validation feedback.
4.  Select **Analyse**.
5.  Review the indicative score, matching skills, and missing skills.
6.  Use the improvement suggestions to strengthen the resume with
    truthful evidence.
7.  Practise with the interview questions.

Use synthetic data for public demos. Do not enter sensitive personal
information into an unreviewed or experimental deployment.

## Privacy and security notes

The current MVP is designed to avoid retaining candidate information:

-   No database or user-account system.
-   No saved analysis history.
-   No resume or job-description file storage.
-   No application-level logging of resume or job-description text.
-   Analysis API responses use `Cache-Control: no-store`.
-   Gemini requests are configured with `store: false`.
-   Gemini credentials are read server-side and must not be exposed to
    browser code.
-   Model responses are validated before being accepted; deterministic
    fallback is used when the Gemini path is unavailable or returns an
    invalid response.

These are implementation characteristics, not a claim of an independent
security audit, formal privacy certification, or production compliance
review. Review applicable privacy, security, and data-protection
obligations before public launch.

## Current limitations

-   Skill recognition is limited to the current 85-skill taxonomy.
-   Unlisted skills, synonyms, niche tools, and nuanced experience may
    not be recognised.
-   The match score measures recognised keyword overlap only.
-   Resume input is plain text; PDF/DOCX parsing is not currently
    implemented.
-   User accounts, saved applications, and progress tracking are not
    implemented.
-   Payment processing and subscriptions are not implemented.
-   Live Gemini generation availability is not guaranteed; the latest
    controlled live test returned HTTP 503.
-   The current MVP is a local application; public cloud deployment is
    not established by this repository description.

## Product and business direction

The proposed business model is **freemium**, subject to customer
validation:

  -----------------------------------------------------------------------
  Offering                            Proposed value
  ----------------------------------- -----------------------------------
  Free                                Limited analyses and core skill-gap
                                      feedback

  Pro                                 More analyses, deeper guidance,
                                      interview preparation, and future
                                      saved-application features

  College / placement-cell plan       Institutional access and
                                      appropriate aggregate
                                      placement-readiness insights
  -----------------------------------------------------------------------

An initial Pro pricing hypothesis is **₹199 per month**. This is not
validated pricing. Institutional pricing would be tested with pilot
partners.

Potential payment providers for an India-focused launch include Razorpay
and Cashfree, subject to technical, commercial, recurring-payment,
refund, and compliance evaluation. No payment gateway is currently
integrated.

### Validation priorities

1.  Interview job seekers to understand their existing application
    workflow.
2.  Observe whether users can complete their first analysis.
3.  Measure whether skill gaps and suggestions are useful and
    actionable.
4.  Measure repeat usage across multiple job descriptions.
5.  Test willingness to pay before implementing subscriptions.
6.  Explore small college or placement-cell pilots.

## Roadmap ideas

-   Expand role-specific and non-IT skill taxonomies.
-   Improve synonym and evidence recognition.
-   Add PDF/DOCX resume parsing.
-   Add accounts and saved job applications.
-   Add deeper personalised learning and interview practice.
-   Validate subscription pricing and implement secure payments.
-   Pilot with colleges and placement cells.
-   Evaluate production deployment, monitoring, and operational
    safeguards.

Roadmap items are proposals, not current features.

## Contributing

This is an early-stage MVP. Before proposing changes:

1.  Describe the problem and intended user benefit.
2.  Keep changes narrowly scoped.
3.  Add or update tests for changed behaviour.
4.  Run the test, lint, type-check, and build commands.
5.  Never include credentials, private resumes, or personal data in
    commits or test fixtures.

Contribution workflow and issue templates can be added as the repository
matures.

## License

No license has been specified yet. Unless a license is added to the
repository, do not assume that the code is available for reuse,
modification, or redistribution.
