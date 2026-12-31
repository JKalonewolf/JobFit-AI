"use client";

import { useRef, useState, type FormEvent } from "react";
import type { AnalyzeResponse, ValidationErrorResponse } from "@/lib/analysis/types";
import { MAX_JD_CHARS, MAX_RESUME_CHARS } from "@/lib/analysis/validation";
import { ArrowRightIcon, BriefcaseIcon, FileTextIcon, ShieldIcon } from "./Icons";
import { ResultsPreview } from "./ResultsPreview";

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function AnalysisWorkspace() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"resumeText" | "jobDescription", string>>
  >({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const inFlightRef = useRef(false);

  const resumeWords = countWords(resumeText);
  const jdWords = countWords(jobDescription);
  const resumeTooLong = resumeText.length > MAX_RESUME_CHARS;
  const jdTooLong = jobDescription.length > MAX_JD_CHARS;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (inFlightRef.current || isAnalyzing) {
      return;
    }

    const nextFieldErrors: Partial<Record<"resumeText" | "jobDescription", string>> = {};
    if (resumeText.trim().length === 0) {
      nextFieldErrors.resumeText = "Please paste your resume text.";
    } else if (resumeText.length > MAX_RESUME_CHARS) {
      nextFieldErrors.resumeText = `Resume text exceeds the ${MAX_RESUME_CHARS.toLocaleString("en-US")} character limit.`;
    }

    if (jobDescription.trim().length === 0) {
      nextFieldErrors.jobDescription = "Please paste the target job description.";
    } else if (jobDescription.length > MAX_JD_CHARS) {
      nextFieldErrors.jobDescription = `Job description exceeds the ${MAX_JD_CHARS.toLocaleString("en-US")} character limit.`;
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setErrorMessage("Please fix the highlighted input errors before analysing.");
      return;
    }

    setFieldErrors({});
    setErrorMessage(null);
    setIsAnalyzing(true);
    inFlightRef.current = true;

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription }),
      });

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const errorBody = payload as Partial<ValidationErrorResponse> | null;
        if (errorBody?.fieldErrors && typeof errorBody.fieldErrors === "object") {
          setFieldErrors(errorBody.fieldErrors);
        }
        setErrorMessage(
          typeof errorBody?.error === "string"
            ? errorBody.error
            : "Unable to complete analysis right now. Please try again."
        );
        return;
      }

      setResult(payload as AnalyzeResponse);

      const resultsEl = document.getElementById("results");
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch {
      setErrorMessage(
        "A network error prevented the analysis from completing. Please check your connection and try again."
      );
    } finally {
      inFlightRef.current = false;
      setIsAnalyzing(false);
    }
  }

  function handleReset() {
    if (isAnalyzing) return;
    setResumeText("");
    setJobDescription("");
    setErrorMessage(null);
    setFieldErrors({});
    setResult(null);
  }

  return (
    <>
      <section
        id="workspace"
        aria-labelledby="workspace-heading"
        className="bg-slate-50/70 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">
              Analysis workspace
            </p>
            <h2
              id="workspace-heading"
              className="mt-2 text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl"
            >
              Compare your resume with a target role
            </h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Paste plain text from your resume and the job description below.
              Inputs are processed in memory and are never stored or logged.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={isAnalyzing}
            className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Resume input area */}
              <div className="flex flex-col">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="resume-input"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900"
                  >
                    <FileTextIcon className="h-4 w-4 text-indigo-600" />
                    Resume text
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResumeText("");
                      setFieldErrors((prev) => ({ ...prev, resumeText: undefined }));
                    }}
                    disabled={resumeText.length === 0 || isAnalyzing}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Clear
                  </button>
                </div>
                <p id="resume-help" className="mb-2.5 text-xs text-slate-500">
                  Paste your education, internships, academic projects, skills,
                  and certifications.
                </p>
                <textarea
                  id="resume-input"
                  name="resume"
                  rows={12}
                  value={resumeText}
                  disabled={isAnalyzing}
                  aria-invalid={Boolean(fieldErrors.resumeText || resumeTooLong)}
                  aria-describedby={
                    fieldErrors.resumeText
                      ? "resume-help resume-count resume-error"
                      : "resume-help resume-count"
                  }
                  onChange={(e) => {
                    setResumeText(e.target.value);
                    if (fieldErrors.resumeText) {
                      setFieldErrors((prev) => ({ ...prev, resumeText: undefined }));
                    }
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    "Example structure:\n\nB.Tech in Computer Science (2025)\nCGPA: 8.1/10\n\nSkills:\n- Languages: Java, Python, SQL\n- Web: HTML, CSS, React, Node.js\n\nProjects:\n- Built a student attendance tracker using React and Express...\n\nInternships / Certifications:\n- Summer Intern, ..."
                  }
                  className={`w-full flex-1 resize-y rounded-xl border bg-white p-4 text-sm leading-6 text-navy-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:opacity-75 ${
                    fieldErrors.resumeText || resumeTooLong
                      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20"
                  }`}
                />
                <div
                  id="resume-count"
                  className="mt-2 flex items-center justify-between text-xs text-slate-500"
                >
                  <span>{resumeWords} words</span>
                  <span className={resumeTooLong ? "font-medium text-rose-600" : ""}>
                    {resumeText.length.toLocaleString("en-US")} /{" "}
                    {MAX_RESUME_CHARS.toLocaleString("en-US")} characters
                  </span>
                </div>
                {fieldErrors.resumeText && (
                  <p id="resume-error" className="mt-1.5 text-xs font-medium text-rose-700">
                    {fieldErrors.resumeText}
                  </p>
                )}
              </div>

              {/* Job description input area */}
              <div className="flex flex-col">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor="jd-input"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900"
                  >
                    <BriefcaseIcon className="h-4 w-4 text-violet-700" />
                    Job description
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setJobDescription("");
                      setFieldErrors((prev) => ({
                        ...prev,
                        jobDescription: undefined,
                      }));
                    }}
                    disabled={jobDescription.length === 0 || isAnalyzing}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-navy-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Clear
                  </button>
                </div>
                <p id="jd-help" className="mb-2.5 text-xs text-slate-500">
                  Paste the role title, eligibility criteria, required skills,
                  and key responsibilities.
                </p>
                <textarea
                  id="jd-input"
                  name="jobDescription"
                  rows={12}
                  value={jobDescription}
                  disabled={isAnalyzing}
                  aria-invalid={Boolean(fieldErrors.jobDescription || jdTooLong)}
                  aria-describedby={
                    fieldErrors.jobDescription
                      ? "jd-help jd-count jd-error"
                      : "jd-help jd-count"
                  }
                  onChange={(e) => {
                    setJobDescription(e.target.value);
                    if (fieldErrors.jobDescription) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        jobDescription: undefined,
                      }));
                    }
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    "Example structure:\n\nRole: Junior Software Engineer\nLocation: Bengaluru / Hybrid\nExperience: 0–1 years (Fresh graduates welcome)\n\nResponsibilities:\n- Build and maintain REST APIs and frontend screens...\n\nRequirements:\n- Strong fundamentals in OOP, DSA, and SQL..."
                  }
                  className={`w-full flex-1 resize-y rounded-xl border bg-white p-4 text-sm leading-6 text-navy-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none disabled:bg-slate-50 disabled:opacity-75 ${
                    fieldErrors.jobDescription || jdTooLong
                      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20"
                  }`}
                />
                <div
                  id="jd-count"
                  className="mt-2 flex items-center justify-between text-xs text-slate-500"
                >
                  <span>{jdWords} words</span>
                  <span className={jdTooLong ? "font-medium text-rose-600" : ""}>
                    {jobDescription.length.toLocaleString("en-US")} /{" "}
                    {MAX_JD_CHARS.toLocaleString("en-US")} characters
                  </span>
                </div>
                {fieldErrors.jobDescription && (
                  <p id="jd-error" className="mt-1.5 text-xs font-medium text-rose-700">
                    {fieldErrors.jobDescription}
                  </p>
                )}
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {errorMessage}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-start gap-2 text-xs leading-5 text-slate-600 sm:max-w-md">
                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>
                  Processed server-side in memory with no storage or logging.
                  Uses Gemini AI when configured, with automatic deterministic
                  fallback. Results are indicative only.
                </span>
              </p>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={
                    (!resumeText && !jobDescription && !result) || isAnalyzing
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-indigo-400"
                >
                  {isAnalyzing ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                      Analysing…
                    </>
                  ) : (
                    <>
                      Analyse
                      <ArrowRightIcon className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      <ResultsPreview result={result} isAnalyzing={isAnalyzing} />
    </>
  );
}
