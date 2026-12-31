export type SkillCategory =
  | "programming"
  | "web-mobile"
  | "data"
  | "cloud-devops"
  | "cs-fundamentals"
  | "testing"
  | "tools"
  | "business"
  | "soft-skills";

export interface SkillDefinition {
  id: string;
  label: string;
  category: SkillCategory;
  aliases: string[];
  /** Optional custom regexes for ambiguous terms (e.g. C, R, Go, SQL). */
  patterns?: RegExp[];
  interviewPrompt: string;
}

export interface AnalyzeRequest {
  resumeText: string;
  jobDescription: string;
}

export interface ScoreBreakdown {
  matchedCount: number;
  requiredSkillCount: number;
  formula: string;
  limitations: string;
}

export type AnalysisMethod = "deterministic-keyword-matching" | "gemini";

export type FallbackReason =
  | "not-configured"
  | "timeout"
  | "invalid-response"
  | "api-error";

export interface AnalyzeResponse {
  matchScore: number | null;
  matchingSkills: string[];
  missingSkills: string[];
  improvementSuggestions: string[];
  interviewQuestions: string[];
  analysisMethod: AnalysisMethod;
  fallbackUsed?: boolean;
  fallbackReason?: FallbackReason;
  scoreBreakdown: ScoreBreakdown;
  disclaimer: string;
}

export interface ValidationErrorResponse {
  error: string;
  fieldErrors: Partial<Record<"resumeText" | "jobDescription", string>>;
}
