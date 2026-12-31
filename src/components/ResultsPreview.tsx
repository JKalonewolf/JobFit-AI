import type { AnalyzeResponse } from "@/lib/analysis/types";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  GaugeIcon,
  InfoIcon,
  MessageIcon,
  SparkIcon,
} from "./Icons";

interface ResultsPreviewProps {
  result: AnalyzeResponse | null;
  isAnalyzing: boolean;
}

const placeholderMatchingSlots = [
  "Core technical skill slot",
  "Tool or framework slot",
  "Domain / project skill slot",
  "Communication / soft skill slot",
];

const placeholderGapSlots = [
  "Skills listed in the job description that are not found in your resume will appear here.",
  "Unmatched terms are listed without inventing candidate qualifications.",
];

const placeholderSuggestionSlots = [
  "Missing job-description skills with honest guidance on adding genuine experience.",
  "Clarity tips for action verbs, measurable outcomes, and resume sections.",
];

const placeholderQuestionSlots = [
  "Role-specific technical questions derived directly from identified job requirements.",
  "Project and fundamentals prompts prioritised around your skill gaps.",
];

function StatusBadge({ label, tone }: { label: string; tone: "neutral" | "active" }) {
  const classes =
    tone === "active"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-indigo-200 bg-indigo-50 text-indigo-700";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      {label}
    </span>
  );
}

function splitTaggedQuestion(text: string): { tag: string | null; body: string } {
  const match = /^\[([^\]]+)\]\s*(.+)$/.exec(text);
  if (!match) {
    return { tag: null, body: text };
  }
  return { tag: match[1], body: match[2] };
}

export function ResultsPreview({ result, isAnalyzing }: ResultsPreviewProps) {
  const hasScore = result !== null && result.matchScore !== null;
  const scoreValue = hasScore ? result.matchScore ?? 0 : 0;

  return (
    <section
      id="results"
      aria-labelledby="results-heading"
      aria-busy={isAnalyzing}
      className="border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
              Analysis results
            </p>
            <h2
              id="results-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl"
            >
              {result ? "Your indicative job-readiness report" : "Your job-readiness plan layout"}
            </h2>
          </div>

          {result ? (
            <span
              className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                result.analysisMethod === "gemini"
                  ? "border-violet-200 bg-violet-50 text-violet-800"
                  : "border-indigo-200 bg-indigo-50 text-indigo-800"
              }`}
            >
              <CheckCircleIcon className="h-3.5 w-3.5 shrink-0" />
              {result.analysisMethod === "gemini"
                ? "Source: Gemini AI (validated)"
                : result.fallbackUsed
                  ? "Source: Deterministic fallback"
                  : `Method: ${result.analysisMethod}`}
            </span>
          ) : (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
              <InfoIcon className="h-3.5 w-3.5 shrink-0" />
              {isAnalyzing ? "Analysing inputs…" : "Awaiting analysis"}
            </span>
          )}
        </div>

        <div
          role="note"
          aria-live="polite"
          className="mt-6 flex items-start gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-4 text-sm leading-6 text-slate-700"
        >
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
          <div>
            <p className="font-semibold text-navy-900">
              {result
                ? result.analysisMethod === "gemini"
                  ? "Gemini AI analysis (indicative only)"
                  : result.fallbackUsed
                    ? "Deterministic fallback used"
                    : "Deterministic analysis"
                : isAnalyzing
                  ? "Analysing resume and job description in memory…"
                  : "Ready to analyse your resume and job description"}
            </p>
            <p className="mt-0.5">
              {result
                ? result.disclaimer
                : "Paste your resume and a job description above, then click Analyse. Uses server-side Gemini AI when configured, with automatic deterministic fallback if unavailable."}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Job match score */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-6 lg:col-span-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-slate-200">
                  <GaugeIcon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-navy-900">
                  Job match score
                </h3>
              </div>
              <StatusBadge
                label={result ? "Indicative" : "Pending"}
                tone={result ? "active" : "neutral"}
              />
            </div>

            <div className="mt-6 flex flex-1 flex-col justify-center rounded-xl border border-slate-200 bg-white p-6 text-center">
              <div className="flex items-baseline justify-center gap-1.5">
                <span
                  className={`font-mono text-4xl font-semibold tracking-tight ${
                    hasScore ? "text-navy-900" : "text-slate-400"
                  }`}
                >
                  {hasScore ? scoreValue : "—"}
                </span>
                <span className="font-mono text-lg text-slate-400">/ 100</span>
              </div>

              <p className="mt-2 text-sm font-medium text-navy-900">
                {result
                  ? hasScore
                    ? `${result.scoreBreakdown.matchedCount} of ${result.scoreBreakdown.requiredSkillCount} identified job skills matched`
                    : "No catalogued skill terms detected in job description"
                  : isAnalyzing
                    ? "Calculating skill overlap…"
                    : "No score calculated yet"}
              </p>

              <div
                role={hasScore ? "progressbar" : undefined}
                aria-valuenow={hasScore ? scoreValue : undefined}
                aria-valuemin={hasScore ? 0 : undefined}
                aria-valuemax={hasScore ? 100 : undefined}
                aria-label={hasScore ? "Indicative skill match score" : undefined}
                className="mx-auto mt-5 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80 ring-inset"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                  style={{ width: `${hasScore ? scoreValue : 0}%` }}
                />
              </div>

              {result ? (
                <div className="mt-4 space-y-1.5 text-left text-xs leading-5 text-slate-600">
                  <p>
                    <span className="font-semibold text-navy-900">Formula:</span>{" "}
                    <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
                      {result.scoreBreakdown.formula}
                    </code>
                  </p>
                  <p>{result.scoreBreakdown.limitations}</p>
                </div>
              ) : (
                <p className="mt-4 text-xs leading-5 text-slate-500">
                  Score is computed only from identified job skill terms matched in
                  your resume — never fabricated, and not an ATS score or hiring
                  probability.
                </p>
              )}
            </div>
          </article>

          {/* Matching skills */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                  <CheckCircleIcon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-navy-900">
                  Matching skills
                </h3>
              </div>
              <StatusBadge
                label={result ? `${result.matchingSkills.length} found` : "Placeholder"}
                tone={result ? "active" : "neutral"}
              />
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Skills identified in the job description that also appear in your
              pasted resume text.
            </p>

            {result ? (
              result.matchingSkills.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {result.matchingSkills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-sm font-medium text-emerald-900"
                    >
                      <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-sm text-slate-600">
                  No overlapping skills from the job description were found in your
                  resume text.
                </div>
              )
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {placeholderMatchingSlots.map((slot) => (
                  <li
                    key={slot}
                    className="flex items-center gap-2.5 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-3 text-sm text-slate-600"
                  >
                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-500/70" />
                    <span>{slot}</span>
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Missing or weakly evidenced skills */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
                  <AlertCircleIcon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-navy-900">
                  Missing or weakly evidenced skills
                </h3>
              </div>
              <StatusBadge
                label={result ? `${result.missingSkills.length} missing` : "Placeholder"}
                tone={result ? "active" : "neutral"}
              />
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Job-description skills not detected in your resume text. Only add
              skills you genuinely have experience with.
            </p>

            {result ? (
              result.missingSkills.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {result.missingSkills.map((skill) => (
                    <li
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-sm font-medium text-amber-900"
                    >
                      <AlertCircleIcon className="h-4 w-4 shrink-0 text-amber-600" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm text-emerald-900">
                  {result.scoreBreakdown.requiredSkillCount > 0
                    ? "All identified job-description skills were detected in your resume text."
                    : "No catalogued skill terms were detected in the job description."}
                </div>
              )
            ) : (
              <ul className="mt-5 space-y-3">
                {placeholderGapSlots.map((detail) => (
                  <li
                    key={detail}
                    className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 text-xs leading-5 text-slate-600"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Resume improvement suggestions */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70">
                  <SparkIcon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-navy-900">
                  Resume improvement suggestions
                </h3>
              </div>
              <StatusBadge
                label={
                  result
                    ? `${result.improvementSuggestions.length} tips`
                    : "Placeholder"
                }
                tone={result ? "active" : "neutral"}
              />
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Evidence-based suggestions grounded strictly in the text you
              submitted.
            </p>

            {result ? (
              <ol className="mt-5 space-y-3">
                {result.improvementSuggestions.map((suggestion, index) => (
                  <li
                    key={suggestion}
                    className="flex gap-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 text-sm leading-6 text-slate-700"
                  >
                    <span className="font-mono text-xs font-semibold text-indigo-600 pt-1">
                      0{index + 1}
                    </span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="mt-5 space-y-3">
                {placeholderSuggestionSlots.map((detail, index) => (
                  <li
                    key={detail}
                    className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 p-4 text-xs leading-5 text-slate-600"
                  >
                    <span className="mr-2 font-mono font-semibold text-indigo-600">
                      0{index + 1}
                    </span>
                    {detail}
                  </li>
                ))}
              </ul>
            )}
          </article>

          {/* Interview preparation questions */}
          <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-12">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-700 ring-1 ring-violet-200/70">
                  <MessageIcon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-navy-900">
                  Interview preparation questions
                </h3>
              </div>
              <StatusBadge
                label={
                  result
                    ? `${result.interviewQuestions.length} questions`
                    : "Placeholder"
                }
                tone={result ? "active" : "neutral"}
              />
            </div>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Prompts derived from the job description skills, prioritising gaps
              first so you can prepare effectively.
            </p>

            {result ? (
              <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {result.interviewQuestions.map((question) => {
                  const { tag, body } = splitTaggedQuestion(question);
                  return (
                    <li
                      key={question}
                      className="flex flex-col rounded-xl border border-violet-100 bg-violet-50/40 p-4"
                    >
                      {tag && (
                        <span className="mb-2 inline-flex w-fit rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-violet-200/80">
                          {tag}
                        </span>
                      )}
                      <p className="text-sm leading-6 text-slate-700">{body}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {placeholderQuestionSlots.map((prompt) => (
                  <li
                    key={prompt}
                    className="rounded-xl border border-dashed border-violet-200 bg-violet-50/30 p-4 text-sm leading-6 text-slate-600"
                  >
                    {prompt}
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
