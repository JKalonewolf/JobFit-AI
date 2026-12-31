import { GoogleGenAI } from "@google/genai";
import { analyzeJobFit } from "./engine";
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  FallbackReason,
} from "./types";

export const GEMINI_MAX_OUTPUT_TOKENS = 2048;
export const GEMINI_TIMEOUT_MS = 15_000;

const MAX_SKILLS = 30;
const MAX_SKILL_LENGTH = 80;
const MAX_SUGGESTIONS = 12;
const MAX_SUGGESTION_LENGTH = 500;
const MAX_QUESTIONS = 12;
const MAX_QUESTION_LENGTH = 400;
const MAX_FORMULA_LENGTH = 300;
const MAX_LIMITATIONS_LENGTH = 500;

const SAFE_MODEL_NAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}$/;

export const GEMINI_DISCLAIMER =
  "AI-assisted indicative analysis generated with Gemini — not an official ATS score and not a hiring probability estimate. Verify suggestions against your genuine experience; never invent qualifications. Inputs are sent with storage disabled and are not persisted or logged by JobFit AI.";

export const FALLBACK_DISCLAIMERS: Record<FallbackReason, string> = {
  "not-configured":
    "Deterministic keyword-match fallback used (Gemini AI is not configured on the server) — not an ATS score and not a hiring probability estimate. Inputs are processed in memory and never stored or logged.",
  timeout:
    "Deterministic keyword-match fallback used (Gemini AI request timed out) — not an ATS score and not a hiring probability estimate. Inputs are processed in memory and never stored or logged.",
  "invalid-response":
    "Deterministic keyword-match fallback used (Gemini AI returned an invalid response) — not an ATS score and not a hiring probability estimate. Inputs are processed in memory and never stored or logged.",
  "api-error":
    "Deterministic keyword-match fallback used (Gemini AI is temporarily unavailable) — not an ATS score and not a hiring probability estimate. Inputs are processed in memory and never stored or logged.",
};

const SYSTEM_INSTRUCTION = [
  "You are JobFit AI, a transparent job-readiness assistant for Indian fresh graduates and early-career job seekers.",
  "Compare the provided resume text against the job description and return strictly valid JSON matching the requested schema.",
  "Rules:",
  "1. Only list skills that are genuinely required or relevant in the job description.",
  "2. Never invent candidate qualifications, degrees, internships, metrics, or skills missing from the resume.",
  "3. Calculate matchScore as round((matchedCount / requiredSkillCount) * 100), or null if no clear job skills are identifiable.",
  "4. Do NOT claim ATS accuracy, guaranteed selection, or hiring probability.",
  "5. Base improvementSuggestions strictly on observable gaps, clarity, action verbs, and truthful evidence.",
  "6. Tailor interviewQuestions to the job description skills, prioritising missing or weakly evidenced skills first.",
].join("\n");

const GEMINI_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "matchScore",
    "matchingSkills",
    "missingSkills",
    "improvementSuggestions",
    "interviewQuestions",
    "scoreBreakdown",
  ],
  properties: {
    matchScore: {
      type: ["integer", "null"],
      minimum: 0,
      maximum: 100,
      description:
        "Indicative integer score 0-100 equal to round((matchedCount / requiredSkillCount) * 100), or null if requiredSkillCount is 0.",
    },
    matchingSkills: {
      type: "array",
      items: { type: "string" },
      maxItems: MAX_SKILLS,
      description: "Job-required skills clearly evidenced in the resume.",
    },
    missingSkills: {
      type: "array",
      items: { type: "string" },
      maxItems: MAX_SKILLS,
      description:
        "Job-required skills absent or not evidenced in the resume.",
    },
    improvementSuggestions: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
      maxItems: MAX_SUGGESTIONS,
      description:
        "Honest, evidence-based resume improvement suggestions without inventing qualifications.",
    },
    interviewQuestions: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
      maxItems: MAX_QUESTIONS,
      description:
        "Interview preparation questions grounded in the job description.",
    },
    scoreBreakdown: {
      type: "object",
      additionalProperties: false,
      required: [
        "matchedCount",
        "requiredSkillCount",
        "formula",
        "limitations",
      ],
      properties: {
        matchedCount: { type: "integer", minimum: 0 },
        requiredSkillCount: { type: "integer", minimum: 0 },
        formula: { type: "string" },
        limitations: { type: "string" },
      },
    },
  },
};

const UNSUPPORTED_CLAIM_PATTERNS = [
  /\b(?:exact|official|guaranteed|accurate|real|true)\s+ats\s+score\b/i,
  /\b\d{1,3}%\s*(?:chance|probability|likelihood)\s+of\s+(?:getting\s+)?(?:hired|selected|shortlisted)\b/i,
  /\bguaranteed\s+(?:to\s+)?(?:get\s+)?(?:hired|selected|shortlisted|pass\s+(?:the\s+)?ats)\b/i,
  /\bwill\s+(?:definitely\s+)?(?:pass\s+(?:the\s+)?ats|get\s+you\s+hired)\b/i,
];

function containsUnsupportedClaim(text: string): boolean {
  const normalized = text.toLowerCase();
  if (/\b(?:not|never|no|does not|doesn't|cannot)\b/.test(normalized)) {
    // Allow explicit negations only if no positive guarantee pattern remains after stripping negated phrases.
    const stripped = text.replace(
      /\b(?:not|never|no|does not|doesn't|cannot)\s+(?:an?\s+)?(?:exact|official|guaranteed|accurate|real|true)?\s*(?:ats\s+score|hiring\s+probability|chance\s+of\s+getting\s+hired)\b/gi,
      ""
    );
    return UNSUPPORTED_CLAIM_PATTERNS.some((pattern) => pattern.test(stripped));
  }
  return UNSUPPORTED_CLAIM_PATTERNS.some((pattern) => pattern.test(text));
}

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export type GeminiConfigResult =
  | { ok: true; config: GeminiConfig }
  | { ok: false; reason: "not-configured" };

export function getGeminiConfig(
  env: Record<string, string | undefined> = process.env
): GeminiConfigResult {
  const apiKey = env.GEMINI_API_KEY?.trim() ?? "";
  const model = env.GEMINI_MODEL?.trim() ?? "";

  if (!apiKey || !model || !SAFE_MODEL_NAME_REGEX.test(model)) {
    return { ok: false, reason: "not-configured" };
  }

  return { ok: true, config: { apiKey, model } };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateStringArray(
  value: unknown,
  options: {
    minItems: number;
    maxItems: number;
    maxItemLength: number;
    dedupe?: boolean;
  }
): string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length < options.minItems || value.length > options.maxItems) {
    return null;
  }

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const item of value) {
    if (typeof item !== "string") {
      return null;
    }
    const trimmed = item.trim();
    if (trimmed.length === 0 || trimmed.length > options.maxItemLength) {
      return null;
    }
    if (containsUnsupportedClaim(trimmed)) {
      return null;
    }

    if (options.dedupe) {
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
    }
    cleaned.push(trimmed);
  }

  if (cleaned.length < options.minItems) {
    return null;
  }

  return cleaned;
}

/**
 * Validates untrusted JSON text returned by Gemini before exposing it to clients.
 */
export function parseAndValidateGeminiOutput(
  rawText: string
): AnalyzeResponse | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return null;
  }

  if (!isPlainObject(parsed)) {
    return null;
  }

  const matchingSkills = validateStringArray(parsed.matchingSkills, {
    minItems: 0,
    maxItems: MAX_SKILLS,
    maxItemLength: MAX_SKILL_LENGTH,
    dedupe: true,
  });
  const missingSkills = validateStringArray(parsed.missingSkills, {
    minItems: 0,
    maxItems: MAX_SKILLS,
    maxItemLength: MAX_SKILL_LENGTH,
    dedupe: true,
  });
  const improvementSuggestions = validateStringArray(
    parsed.improvementSuggestions,
    {
      minItems: 1,
      maxItems: MAX_SUGGESTIONS,
      maxItemLength: MAX_SUGGESTION_LENGTH,
    }
  );
  const interviewQuestions = validateStringArray(parsed.interviewQuestions, {
    minItems: 1,
    maxItems: MAX_QUESTIONS,
    maxItemLength: MAX_QUESTION_LENGTH,
  });

  if (
    !matchingSkills ||
    !missingSkills ||
    !improvementSuggestions ||
    !interviewQuestions
  ) {
    return null;
  }

  const breakdown = parsed.scoreBreakdown;
  if (!isPlainObject(breakdown)) {
    return null;
  }

  const matchedCount = breakdown.matchedCount;
  const requiredSkillCount = breakdown.requiredSkillCount;
  const formula = breakdown.formula;
  const limitations = breakdown.limitations;

  if (
    typeof matchedCount !== "number" ||
    !Number.isInteger(matchedCount) ||
    matchedCount < 0 ||
    typeof requiredSkillCount !== "number" ||
    !Number.isInteger(requiredSkillCount) ||
    requiredSkillCount < 0 ||
    matchedCount > requiredSkillCount
  ) {
    return null;
  }

  if (
    typeof formula !== "string" ||
    formula.trim().length === 0 ||
    formula.trim().length > MAX_FORMULA_LENGTH ||
    containsUnsupportedClaim(formula)
  ) {
    return null;
  }

  if (
    typeof limitations !== "string" ||
    limitations.trim().length === 0 ||
    limitations.trim().length > MAX_LIMITATIONS_LENGTH ||
    containsUnsupportedClaim(limitations)
  ) {
    return null;
  }

  const rawScore = parsed.matchScore;
  let matchScore: number | null;
  if (rawScore === null) {
    if (requiredSkillCount !== 0) {
      return null;
    }
    matchScore = null;
  } else if (
    typeof rawScore === "number" &&
    Number.isFinite(rawScore) &&
    rawScore >= 0 &&
    rawScore <= 100
  ) {
    if (requiredSkillCount === 0) {
      return null;
    }
    matchScore = Math.round(rawScore);
  } else {
    return null;
  }

  return {
    matchScore,
    matchingSkills,
    missingSkills,
    improvementSuggestions,
    interviewQuestions,
    analysisMethod: "gemini",
    fallbackUsed: false,
    scoreBreakdown: {
      matchedCount,
      requiredSkillCount,
      formula: formula.trim(),
      limitations: limitations.trim(),
    },
    disclaimer: GEMINI_DISCLAIMER,
  };
}

export interface GeminiInteractionRequestOptions {
  timeout_ms?: number;
  signal?: AbortSignal;
  retries?: {
    strategy: "none";
  };
}

export interface GeminiInteractionResult {
  status?: string;
  output_text?: string | null;
}

export interface GeminiInteractionClient {
  interactions: {
    create: (
      params: {
        model: string;
        input: string;
        system_instruction: string;
        store: boolean;
        automatic_continuation: boolean;
        generation_config: {
          max_output_tokens: number;
        };
        response_format: {
          type: "text";
          mime_type: "application/json";
          schema: Record<string, unknown>;
        };
      },
      options?: GeminiInteractionRequestOptions
    ) => Promise<GeminiInteractionResult>;
  };
}

export type GeminiErrorCategory =
  | "authentication"
  | "authorization"
  | "quota"
  | "invalid-request"
  | "model-unavailable"
  | "network"
  | "timeout"
  | "server-error"
  | "unknown";

export type GeminiAllowedErrorClass =
  | "CreateInteractionClientError"
  | "CreateInteractionServerError"
  | "ConnectionError"
  | "RequestTimeoutError"
  | "RequestAbortedError"
  | "TimeoutError"
  | "AbortError"
  | "TypeError"
  | "UnknownError";

export interface GeminiErrorDiagnostic {
  errorClass: GeminiAllowedErrorClass;
  category: GeminiErrorCategory;
  httpStatus?: number;
  providerCode?: string;
}

const ALLOWED_ERROR_CLASSES = new Set<GeminiAllowedErrorClass>([
  "CreateInteractionClientError",
  "CreateInteractionServerError",
  "ConnectionError",
  "RequestTimeoutError",
  "RequestAbortedError",
  "TimeoutError",
  "AbortError",
  "TypeError",
]);

const SAFE_PROVIDER_CODE_REGEX = /^[A-Z0-9_]{2,64}$/;

/**
 * Pure allowlisted error classifier for server-side diagnostics only.
 * Never inspects error messages, headers, bodies, data$, stack traces, or credentials.
 */
export function classifyGeminiError(error: unknown): GeminiErrorDiagnostic {
  if (typeof error !== "object" || error === null) {
    return { errorClass: "UnknownError", category: "unknown" };
  }

  const candidate = error as {
    name?: unknown;
    statusCode?: unknown;
    status?: unknown;
    error?: unknown;
  };

  const rawName = typeof candidate.name === "string" ? candidate.name : "";
  const errorClass: GeminiAllowedErrorClass = ALLOWED_ERROR_CLASSES.has(
    rawName as GeminiAllowedErrorClass
  )
    ? (rawName as GeminiAllowedErrorClass)
    : "UnknownError";

  let httpStatus: number | undefined;
  const rawStatus =
    typeof candidate.statusCode === "number"
      ? candidate.statusCode
      : typeof candidate.status === "number"
        ? candidate.status
        : undefined;
  if (
    rawStatus !== undefined &&
    Number.isInteger(rawStatus) &&
    rawStatus >= 100 &&
    rawStatus <= 599
  ) {
    httpStatus = rawStatus;
  }

  let providerCode: string | undefined;
  if (isPlainObject(candidate.error)) {
    const rawCode =
      typeof candidate.error.code === "string"
        ? candidate.error.code
        : typeof candidate.error.status === "string"
          ? candidate.error.status
          : undefined;
    if (rawCode !== undefined && SAFE_PROVIDER_CODE_REGEX.test(rawCode)) {
      providerCode = rawCode;
    }
  }

  let category: GeminiErrorCategory = "unknown";
  if (
    errorClass === "TimeoutError" ||
    errorClass === "RequestTimeoutError" ||
    errorClass === "AbortError"
  ) {
    category = "timeout";
  } else if (httpStatus === 401 || providerCode === "UNAUTHENTICATED" || providerCode === "API_KEY_INVALID") {
    category = "authentication";
  } else if (httpStatus === 403 || providerCode === "PERMISSION_DENIED") {
    category = "authorization";
  } else if (httpStatus === 429 || providerCode === "RESOURCE_EXHAUSTED") {
    category = "quota";
  } else if (httpStatus === 404 || providerCode === "NOT_FOUND") {
    category = "model-unavailable";
  } else if (httpStatus === 400 || providerCode === "INVALID_ARGUMENT") {
    category = "invalid-request";
  } else if (httpStatus !== undefined && httpStatus >= 500) {
    category = "server-error";
  } else if (httpStatus === 408) {
    category = "timeout";
  } else if (errorClass === "ConnectionError" || errorClass === "TypeError") {
    category = "network";
  }

  const diagnostic: GeminiErrorDiagnostic = { errorClass, category };
  if (httpStatus !== undefined) {
    diagnostic.httpStatus = httpStatus;
  }
  if (providerCode !== undefined) {
    diagnostic.providerCode = providerCode;
  }
  return diagnostic;
}

export interface AnalyzeWithFallbackOptions {
  env?: Record<string, string | undefined>;
  timeoutMs?: number;
  clientFactory?: (config: GeminiConfig, timeoutMs: number) => GeminiInteractionClient;
  /** Optional server-side callback receiving sanitized diagnostic metadata only. */
  onErrorDiagnostic?: (diagnostic: GeminiErrorDiagnostic) => void;
}

class TimeoutError extends Error {
  constructor() {
    super("Gemini request timed out.");
    this.name = "TimeoutError";
  }
}

async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  onTimeout: () => void
): Promise<T> {
  // Prevent late rejections on the underlying SDK promise from becoming unhandled after timeout.
  promise.catch(() => {});

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          onTimeout();
          reject(new TimeoutError());
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

function buildUserPrompt(input: AnalyzeRequest): string {
  return [
    "Analyse how well the candidate resume aligns with the job description.",
    "Return JSON only.",
    "",
    "<job_description>",
    input.jobDescription,
    "</job_description>",
    "",
    "<resume_text>",
    input.resumeText,
    "</resume_text>",
  ].join("\n");
}

function buildFallbackResponse(
  input: AnalyzeRequest,
  reason: FallbackReason
): AnalyzeResponse {
  const fallback = analyzeJobFit(input);
  return {
    ...fallback,
    analysisMethod: "deterministic-keyword-matching",
    fallbackUsed: true,
    fallbackReason: reason,
    disclaimer: FALLBACK_DISCLAIMERS[reason],
  };
}

function defaultClientFactory(
  config: GeminiConfig,
  timeoutMs: number
): GeminiInteractionClient {
  return new GoogleGenAI({
    apiKey: config.apiKey,
    httpOptions: { timeout: timeoutMs },
  }) as unknown as GeminiInteractionClient;
}

/**
 * Server-only analysis entry point.
 * Uses Gemini when configured and valid; falls back cleanly to deterministic analysis otherwise.
 * Never logs, persists, or exposes prompts, resume contents, API keys, or raw SDK errors.
 */
export async function analyzeWithFallback(
  input: AnalyzeRequest,
  options: AnalyzeWithFallbackOptions = {}
): Promise<AnalyzeResponse> {
  if (typeof window !== "undefined") {
    throw new Error("Gemini analysis service must only run on the server.");
  }

  const configResult = getGeminiConfig(options.env ?? process.env);
  if (!configResult.ok) {
    return buildFallbackResponse(input, "not-configured");
  }

  const timeoutMs = options.timeoutMs ?? GEMINI_TIMEOUT_MS;
  const createClient = options.clientFactory ?? defaultClientFactory;
  const controller = new AbortController();

  try {
    const client = createClient(configResult.config, timeoutMs);
    const requestPromise = client.interactions.create(
      {
        model: configResult.config.model,
        input: buildUserPrompt(input),
        system_instruction: SYSTEM_INSTRUCTION,
        store: false,
        automatic_continuation: false,
        generation_config: {
          max_output_tokens: GEMINI_MAX_OUTPUT_TOKENS,
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: GEMINI_RESPONSE_SCHEMA,
        },
      },
      {
        timeout_ms: timeoutMs,
        signal: controller.signal,
        retries: { strategy: "none" },
      }
    );

    const interaction = await withTimeout(requestPromise, timeoutMs, () => {
      // Abort without a custom TimeoutError reason so the SDK stops immediately instead of retrying.
      controller.abort();
    });

    if (interaction?.status !== "completed") {
      return buildFallbackResponse(input, "invalid-response");
    }

    const outputText = interaction.output_text;
    if (typeof outputText !== "string" || outputText.trim().length === 0) {
      return buildFallbackResponse(input, "invalid-response");
    }

    const validated = parseAndValidateGeminiOutput(outputText);
    if (!validated) {
      return buildFallbackResponse(input, "invalid-response");
    }

    return validated;
  } catch (error) {
    const diagnostic =
      controller.signal.aborted
        ? { errorClass: "TimeoutError" as const, category: "timeout" as const }
        : classifyGeminiError(error);

    options.onErrorDiagnostic?.(diagnostic);

    if (diagnostic.category === "timeout") {
      return buildFallbackResponse(input, "timeout");
    }
    return buildFallbackResponse(input, "api-error");
  }
}
