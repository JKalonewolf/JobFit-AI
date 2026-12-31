import { extractSkills } from "./skills";
import type { AnalyzeRequest, AnalyzeResponse, SkillDefinition } from "./types";

const ACTION_VERB_REGEX =
  /\b(built|developed|implemented|designed|created|engineered|tested|automated|analysed|analyzed|deployed|maintained|optimised|optimized|led|delivered|reduced|improved|migrated)\b/i;

const METRIC_REGEX =
  /\b\d+(?:\.\d+)?\s*(?:%|percent|ms|s|sec|seconds|minutes|hrs|hours|users|requests|records|rows|queries|projects|tests|x)\b/i;

const SECTION_REGEX =
  /\b(education|projects?|internships?|experience|skills?|certifications?|summary|objective)\b/i;

const SCORE_FORMULA =
  "round((matchedJobSkills / totalIdentifiedJobSkills) * 100)";

const SCORE_LIMITATIONS =
  "Counts exact and alias matches against a built-in skill taxonomy only. Does not evaluate years of experience, proficiency depth, domain synonyms outside the taxonomy, or uncatalogued tools.";

export const ANALYSIS_DISCLAIMER =
  "Deterministic keyword-match preview only — not an AI evaluation, not an ATS score, and not a hiring probability estimate. All inputs are processed in memory and never stored or logged.";

function buildSuggestions(
  resumeText: string,
  jobSkills: SkillDefinition[],
  matchingSkills: SkillDefinition[],
  missingSkills: SkillDefinition[]
): string[] {
  const suggestions: string[] = [];

  if (jobSkills.length === 0) {
    suggestions.push(
      "No recognised skill terms were detected in the job description. Paste the full requirements and responsibilities section so key skills can be compared."
    );
    return suggestions;
  }

  if (missingSkills.length > 0) {
    const sample = missingSkills
      .slice(0, 6)
      .map((skill) => skill.label)
      .join(", ");
    const extraCount = missingSkills.length - 6;
    const suffix = extraCount > 0 ? `, and ${extraCount} more` : "";
    suggestions.push(
      `The job description lists ${sample}${suffix}, which were not found in your resume. Only add them if you have genuine coursework, project, or internship experience — never invent qualifications.`
    );
  } else {
    suggestions.push(
      "All identified skill terms from the job description appear in your resume. Next, review whether each skill is supported by a concrete project or internship bullet."
    );
  }

  if (matchingSkills.length > 0 && !ACTION_VERB_REGEX.test(resumeText)) {
    const topMatches = matchingSkills
      .slice(0, 3)
      .map((skill) => skill.label)
      .join(", ");
    suggestions.push(
      `Pair matched skills (${topMatches}) with clear action verbs such as "built", "implemented", "tested", or "analysed" so reviewers can see how you applied them.`
    );
  }

  if (!METRIC_REGEX.test(resumeText)) {
    suggestions.push(
      "No measurable outcomes (such as percentages, user counts, latency reductions, or test counts) were detected in your resume. Where truthful, add concrete results to strengthen project evidence."
    );
  }

  if (!SECTION_REGEX.test(resumeText)) {
    suggestions.push(
      "Consider adding clear section headings (Education, Skills, Projects, Internships) so recruiters can quickly locate evidence relevant to this role."
    );
  }

  if (resumeText.trim().split(/\s+/).length < 60) {
    suggestions.push(
      "Your pasted resume text is quite brief. Adding complete project descriptions, coursework, and internship responsibilities will produce a more meaningful comparison."
    );
  }

  return suggestions;
}

function buildInterviewQuestions(
  jobSkills: SkillDefinition[],
  matchingSkills: SkillDefinition[],
  missingSkills: SkillDefinition[]
): string[] {
  if (jobSkills.length === 0) {
    return [
      "What specific responsibilities from this job description align best with your academic projects or internships?",
      "Which core fundamentals of this role would you revise first before a technical round?",
      "Walk through one project you built end to end, explaining the problem, your approach, and what you would improve next.",
    ];
  }

  // Prioritise missing skills first (high-value prep gaps), then matched skills (project deep-dives).
  const ordered = [...missingSkills, ...matchingSkills];
  const questions = ordered
    .slice(0, 6)
    .map((skill) => `[${skill.label}] ${skill.interviewPrompt}`);

  return questions;
}

/**
 * Pure, deterministic, in-memory analysis engine.
 * Guarantees no persistence, no logging, no network calls, and no fabricated skills.
 */
export function analyzeJobFit(input: AnalyzeRequest): AnalyzeResponse {
  const resumeSkills = extractSkills(input.resumeText);
  const jobSkills = extractSkills(input.jobDescription);

  const resumeSkillIds = new Set(resumeSkills.map((skill) => skill.id));

  const matchingSkills: SkillDefinition[] = [];
  const missingSkills: SkillDefinition[] = [];

  for (const jobSkill of jobSkills) {
    if (resumeSkillIds.has(jobSkill.id)) {
      matchingSkills.push(jobSkill);
    } else {
      missingSkills.push(jobSkill);
    }
  }

  const requiredSkillCount = jobSkills.length;
  const matchedCount = matchingSkills.length;
  const matchScore =
    requiredSkillCount === 0
      ? null
      : Math.round((matchedCount / requiredSkillCount) * 100);

  return {
    matchScore,
    matchingSkills: matchingSkills.map((skill) => skill.label),
    missingSkills: missingSkills.map((skill) => skill.label),
    improvementSuggestions: buildSuggestions(
      input.resumeText,
      jobSkills,
      matchingSkills,
      missingSkills
    ),
    interviewQuestions: buildInterviewQuestions(
      jobSkills,
      matchingSkills,
      missingSkills
    ),
    analysisMethod: "deterministic-keyword-matching",
    scoreBreakdown: {
      matchedCount,
      requiredSkillCount,
      formula: SCORE_FORMULA,
      limitations: SCORE_LIMITATIONS,
    },
    disclaimer: ANALYSIS_DISCLAIMER,
  };
}
