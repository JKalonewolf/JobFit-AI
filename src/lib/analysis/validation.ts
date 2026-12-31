import type { AnalyzeRequest, ValidationErrorResponse } from "./types";

export const MAX_RESUME_CHARS = 25_000;
export const MAX_JD_CHARS = 20_000;
export const MAX_REQUEST_BYTES = 120_000;

export type ValidationResult =
  | {
      ok: true;
      data: AnalyzeRequest;
    }
  | {
      ok: false;
      status: 400 | 413;
      body: ValidationErrorResponse;
    };

/**
 * Validates the parsed JSON payload for POST /api/analyze.
 * Never echoes raw resume or job description content in error messages.
 */
export function validateAnalyzeRequest(payload: unknown): ValidationResult {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return {
      ok: false,
      status: 400,
      body: {
        error: "Request body must be a JSON object with resumeText and jobDescription strings.",
        fieldErrors: {},
      },
    };
  }

  const record = payload as Record<string, unknown>;
  const rawResume = record.resumeText;
  const rawJd = record.jobDescription;

  const fieldErrors: ValidationErrorResponse["fieldErrors"] = {};
  let exceedsLimit = false;

  if (typeof rawResume !== "string") {
    fieldErrors.resumeText = "Resume text is required and must be a string.";
  } else if (rawResume.trim().length === 0) {
    fieldErrors.resumeText = "Resume text cannot be empty.";
  } else if (rawResume.length > MAX_RESUME_CHARS) {
    fieldErrors.resumeText = `Resume text exceeds the ${MAX_RESUME_CHARS.toLocaleString("en-US")} character limit.`;
    exceedsLimit = true;
  }

  if (typeof rawJd !== "string") {
    fieldErrors.jobDescription = "Job description is required and must be a string.";
  } else if (rawJd.trim().length === 0) {
    fieldErrors.jobDescription = "Job description cannot be empty.";
  } else if (rawJd.length > MAX_JD_CHARS) {
    fieldErrors.jobDescription = `Job description exceeds the ${MAX_JD_CHARS.toLocaleString("en-US")} character limit.`;
    exceedsLimit = true;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: exceedsLimit ? 413 : 400,
      body: {
        error: exceedsLimit
          ? "Input exceeds the maximum allowed length."
          : "Please fix the validation errors before analysing.",
        fieldErrors,
      },
    };
  }

  return {
    ok: true,
    data: {
      resumeText: (rawResume as string).trim(),
      jobDescription: (rawJd as string).trim(),
    },
  };
}
