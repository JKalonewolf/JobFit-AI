import assert from "node:assert/strict";
import fs from "node:fs";
import * as nodeModule from "node:module";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

type ResolveHook = (
  specifier: string,
  context: { parentURL?: string },
  nextResolve: (specifier: string, context: { parentURL?: string }) => {
    url: string;
    shortCircuit?: boolean;
  }
) => { url: string; shortCircuit?: boolean };

const registerModuleHooks = (
  nodeModule as unknown as {
    registerHooks: (hooks: { resolve: ResolveHook }) => void;
  }
).registerHooks;

// Resolve extensionless TypeScript imports and Next.js "@/*" alias for Node 24 native test execution.
registerModuleHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = path.join(projectRoot, "src", `${specifier.slice(2)}.ts`);
      if (fs.existsSync(target)) {
        return { url: pathToFileURL(target).href, shortCircuit: true };
      }
    }

    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const candidate = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(candidate)) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }

    return nextResolve(specifier, context);
  },
});

const { analyzeJobFit } = await import("../src/lib/analysis/engine");
const { extractSkills } = await import("../src/lib/analysis/skills");
const {
  MAX_JD_CHARS,
  MAX_REQUEST_BYTES,
  MAX_RESUME_CHARS,
  validateAnalyzeRequest,
} = await import("../src/lib/analysis/validation");
const { POST } = await import("../src/app/api/analyze/route");

test("strong skill match produces high indicative score and zero missing skills", () => {
  const result = analyzeJobFit({
    resumeText:
      "Education: B.Tech CS. Skills: TypeScript, React, Next.js, Tailwind CSS, Git, REST API. Projects: Built a dashboard using React and Next.js reducing load time by 35%.",
    jobDescription:
      "Hiring a Junior Frontend Engineer with TypeScript, React, Next.js, Tailwind CSS, REST APIs, and Git.",
  });

  assert.equal(result.matchScore, 100);
  assert.equal(result.missingSkills.length, 0);
  assert.deepEqual(result.matchingSkills, [
    "Git",
    "Next.js",
    "React",
    "REST API",
    "Tailwind CSS",
    "TypeScript",
  ]);
  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.scoreBreakdown.matchedCount, 6);
  assert.equal(result.scoreBreakdown.requiredSkillCount, 6);
  assert.ok(result.interviewQuestions.length > 0);
  assert.ok(result.disclaimer.toLowerCase().includes("not an ats score"));
});

test("partial skill match calculates exact rounded ratio and separates matched vs missing", () => {
  const result = analyzeJobFit({
    resumeText:
      "Skills: Python, SQL, Pandas. Built an exploratory data analysis notebook for campus placement trends.",
    jobDescription:
      "Data Analyst role requiring Python, SQL, Pandas, Power BI, Tableau, and Statistics.",
  });

  assert.equal(result.scoreBreakdown.requiredSkillCount, 6);
  assert.equal(result.scoreBreakdown.matchedCount, 3);
  // 3 / 6 = 50
  assert.equal(result.matchScore, 50);
  assert.deepEqual(result.matchingSkills, [
    "Pandas",
    "Python",
    "SQL",
  ]);
  assert.deepEqual(result.missingSkills, ["Power BI", "Statistics", "Tableau"]);
  assert.ok(
    result.improvementSuggestions.some((s) => s.includes("Power BI") && s.includes("Tableau"))
  );
  assert.ok(result.interviewQuestions[0].startsWith("[Power BI]"));
});

test("no skill match returns score 0 and lists all identified job skills as missing", () => {
  const result = analyzeJobFit({
    resumeText:
      "BA Economics graduate experienced in event coordination, debate club, and community outreach.",
    jobDescription:
      "Backend Developer required with Java, Spring Boot, PostgreSQL, Docker, and Kubernetes.",
  });

  assert.equal(result.matchScore, 0);
  assert.deepEqual(result.matchingSkills, []);
  assert.deepEqual(result.missingSkills, [
    "Docker",
    "Java",
    "Kubernetes",
    "PostgreSQL",
    "Spring Boot",
  ]);
});

test("empty or whitespace-only resume is rejected with field error", () => {
  const res = validateAnalyzeRequest({
    resumeText: "   \n\t  ",
    jobDescription: "Junior developer needing Python and SQL.",
  });

  assert.equal(res.ok, false);
  assert.equal(res.status, 400);
  assert.ok(res.body.fieldErrors.resumeText);
  assert.equal(res.body.fieldErrors.jobDescription, undefined);
});

test("empty or whitespace-only job description is rejected with field error", () => {
  const res = validateAnalyzeRequest({
    resumeText: "B.Tech student skilled in Python, SQL, and Git.",
    jobDescription: "",
  });

  assert.equal(res.ok, false);
  assert.equal(res.status, 400);
  assert.ok(res.body.fieldErrors.jobDescription);
  assert.equal(res.body.fieldErrors.resumeText, undefined);
});

test("malformed inputs and wrong types are rejected without echoing raw content", async () => {
  assert.equal(validateAnalyzeRequest(null).ok, false);
  assert.equal(validateAnalyzeRequest([]).ok, false);
  assert.equal(validateAnalyzeRequest({ resumeText: 123, jobDescription: true }).ok, false);

  const secretMarker = "PRIVATE_RESUME_TOKEN_98765";
  const malformedRes = await POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: `{invalid json ${secretMarker}`,
    })
  );
  assert.equal(malformedRes.status, 400);
  assert.equal(malformedRes.headers.get("cache-control"), "no-store");
  const malformedBody = await malformedRes.text();
  assert.equal(malformedBody.includes(secretMarker), false);

  const wrongTypeRes = await POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "resume=test",
    })
  );
  assert.equal(wrongTypeRes.status, 415);
});

test("long resume, long job description, and oversized payload are rejected with 413", async () => {
  const longResume = validateAnalyzeRequest({
    resumeText: "a".repeat(MAX_RESUME_CHARS + 1),
    jobDescription: "Seeking Python developer.",
  });
  assert.equal(longResume.ok, false);
  assert.equal(longResume.status, 413);
  assert.ok(longResume.body.fieldErrors.resumeText);

  const longJd = validateAnalyzeRequest({
    resumeText: "Python developer.",
    jobDescription: "b".repeat(MAX_JD_CHARS + 1),
  });
  assert.equal(longJd.ok, false);
  assert.equal(longJd.status, 413);
  assert.ok(longJd.body.fieldErrors.jobDescription);

  const hugeBody = await POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "x".repeat(MAX_REQUEST_BYTES),
        jobDescription: "Seeking React developer.",
      }),
    })
  );
  assert.equal(hugeBody.status, 413);
});

test("no fabricated skills: every matched and missing skill comes strictly from job description taxonomy", () => {
  const resumeText = "Experienced in Rust, Kubernetes, Terraform, and GraphQL.";
  const jobDescription = "Seeking a fresher comfortable with Python and SQL.";
  const result = analyzeJobFit({ resumeText, jobDescription });
  const expectedJobSkills = extractSkills(jobDescription).map((s) => s.label);
  const expectedResumeSkills = new Set(extractSkills(resumeText).map((s) => s.label));

  assert.deepEqual(
    [...result.matchingSkills, ...result.missingSkills].sort(),
    expectedJobSkills.sort()
  );
  for (const matched of result.matchingSkills) {
    assert.equal(expectedResumeSkills.has(matched), true);
  }
  // Resume-only skills must never leak into matchingSkills or missingSkills.
  assert.equal(result.matchingSkills.includes("Rust"), false);
  assert.equal(result.missingSkills.includes("Kubernetes"), false);
});

test("boundary-aware extraction avoids false substring matches", () => {
  const skills = extractSkills(
    "Digital marketing graduate working with JavaScript, GitHub, NoSQL, MySQL, Tailwind CSS, and React Native."
  ).map((s) => s.label);

  assert.equal(skills.includes("JavaScript"), true);
  assert.equal(skills.includes("Java"), false);
  assert.equal(skills.includes("GitHub"), true);
  assert.equal(skills.includes("Git"), false);
  assert.equal(skills.includes("NoSQL"), true);
  assert.equal(skills.includes("MySQL"), true);
  assert.equal(skills.includes("SQL"), false);
  assert.equal(skills.includes("Tailwind CSS"), true);
  assert.equal(skills.includes("CSS"), false);
  assert.equal(skills.includes("React Native"), true);
  assert.equal(skills.includes("React"), false);
});

test("job description without catalogued skills returns null score honestly", () => {
  const result = analyzeJobFit({
    resumeText: "B.Com graduate with experience in campus societies.",
    jobDescription: "Looking for an enthusiastic fresher ready to learn on the job.",
  });

  assert.equal(result.matchScore, null);
  assert.deepEqual(result.matchingSkills, []);
  assert.deepEqual(result.missingSkills, []);
  assert.equal(result.scoreBreakdown.requiredSkillCount, 0);
  assert.ok(result.interviewQuestions.length >= 3);
});

test("no resume persistence, logging, or cross-request state leakage", async () => {
  const sourceFiles = [
    "src/app/api/analyze/route.ts",
    "src/lib/analysis/engine.ts",
    "src/lib/analysis/skills.ts",
    "src/lib/analysis/validation.ts",
  ];
  const forbiddenPatterns = [
    /\bconsole\.(?:log|info|warn|error|debug)\b/,
    /\bnode:fs\b|\bfrom\s+["']fs["']/,
    /\blocalStorage\b|\bsessionStorage\b/,
    /\bfetch\(/,
  ];

  for (const relPath of sourceFiles) {
    const content = fs.readFileSync(path.join(projectRoot, relPath), "utf8");
    for (const pattern of forbiddenPatterns) {
      assert.equal(
        pattern.test(content),
        false,
        `Unexpected persistence/logging/network pattern ${pattern} in ${relPath}`
      );
    }
  }

  // First request with Python + AWS
  const firstRes = await POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "UNIQUE_CANDIDATE_ALPHA Skilled in Python and AWS.",
        jobDescription: "Role requiring Python and AWS.",
      }),
    })
  );
  assert.equal(firstRes.status, 200);
  assert.equal(firstRes.headers.get("cache-control"), "no-store");
  const firstData = await firstRes.json();
  assert.equal(firstData.matchScore, 100);

  // Second request must not carry over skills or text from first request
  const secondRes = await POST(
    new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resumeText: "Fresher experienced in Figma.",
        jobDescription: "Role requiring Python and AWS.",
      }),
    })
  );
  assert.equal(secondRes.status, 200);
  assert.equal(secondRes.headers.get("cache-control"), "no-store");
  const secondBodyText = await secondRes.text();
  const secondData = JSON.parse(secondBodyText);
  assert.equal(secondData.matchScore, 0);
  assert.deepEqual(secondData.matchingSkills, []);
  assert.equal(secondBodyText.includes("UNIQUE_CANDIDATE_ALPHA"), false);
});
