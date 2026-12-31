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
const {
  GEMINI_DISCLAIMER,
  GEMINI_MAX_OUTPUT_TOKENS,
  analyzeWithFallback,
  classifyGeminiError,
  getGeminiConfig,
  parseAndValidateGeminiOutput,
} = await import("../src/lib/analysis/gemini");
const { POST } = await import("../src/app/api/analyze/route");

const SAMPLE_INPUT = {
  resumeText:
    "B.Tech CS graduate. Skills: Python, SQL, Git. Built a campus library tracker with Python and SQL.",
  jobDescription:
    "Junior Backend Engineer requiring Python, SQL, Docker, and Git.",
};

const VALID_GEMINI_PAYLOAD = {
  matchScore: 75,
  matchingSkills: ["Python", "SQL", "Git"],
  missingSkills: ["Docker"],
  improvementSuggestions: [
    "Only add Docker if you have genuine coursework or project experience with containers.",
    "Add measurable outcomes to your campus library tracker project bullet.",
  ],
  interviewQuestions: [
    "Explain the difference between a Docker image and a container.",
    "How do INNER JOIN and LEFT JOIN differ in SQL?",
  ],
  scoreBreakdown: {
    matchedCount: 3,
    requiredSkillCount: 4,
    formula: "round((matchedCount / requiredSkillCount) * 100)",
    limitations:
      "Indicative assessment only; not an official ATS score or hiring probability estimate.",
  },
};

test("missing GEMINI_API_KEY triggers deterministic fallback without calling SDK", async () => {
  let called = false;
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "", GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => {
      called = true;
      throw new Error("Should not be invoked");
    },
  });

  const expectedDeterministic = analyzeJobFit(SAMPLE_INPUT);
  assert.equal(called, false);
  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "not-configured");
  assert.equal(result.matchScore, expectedDeterministic.matchScore);
  assert.deepEqual(result.matchingSkills, expectedDeterministic.matchingSkills);
  assert.deepEqual(result.missingSkills, expectedDeterministic.missingSkills);
});

test("missing GEMINI_MODEL triggers deterministic fallback without calling SDK", async () => {
  let called = false;
  assert.equal(
    getGeminiConfig({ GEMINI_API_KEY: "test-key-placeholder", GEMINI_MODEL: "   " }).ok,
    false
  );

  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "test-key-placeholder" },
    clientFactory: () => {
      called = true;
      throw new Error("Should not be invoked");
    },
  });

  assert.equal(called, false);
  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "not-configured");
});

test("successful Gemini response is validated, sets store:false, omits tools, and applies authoritative disclaimer", async () => {
  let capturedParams: Record<string, unknown> | null = null;
  let capturedOptions: Record<string, unknown> | null = null;

  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => ({
      interactions: {
        async create(params, options) {
          capturedParams = params as unknown as Record<string, unknown>;
          capturedOptions = (options ?? null) as Record<string, unknown> | null;
          return {
            status: "completed",
            output_text: JSON.stringify(VALID_GEMINI_PAYLOAD),
          };
        },
      },
    }),
  });

  assert.equal(result.analysisMethod, "gemini");
  assert.equal(result.fallbackUsed, false);
  assert.equal(result.matchScore, 75);
  assert.deepEqual(result.matchingSkills, ["Python", "SQL", "Git"]);
  assert.deepEqual(result.missingSkills, ["Docker"]);
  assert.deepEqual(result.improvementSuggestions, VALID_GEMINI_PAYLOAD.improvementSuggestions);
  assert.deepEqual(result.interviewQuestions, VALID_GEMINI_PAYLOAD.interviewQuestions);
  assert.equal(result.disclaimer, GEMINI_DISCLAIMER);

  assert.ok(capturedParams);
  assert.equal((capturedParams as Record<string, unknown>).store, false);
  assert.equal((capturedParams as Record<string, unknown>).automatic_continuation, false);
  assert.equal((capturedParams as Record<string, unknown>).model, "gemini-helium");
  assert.equal("tools" in (capturedParams as Record<string, unknown>), false);
  assert.deepEqual(
    (capturedParams as Record<string, unknown>).generation_config,
    { max_output_tokens: GEMINI_MAX_OUTPUT_TOKENS }
  );
  const responseFormat = (capturedParams as Record<string, unknown>)
    .response_format as Record<string, unknown>;
  assert.equal(responseFormat.mime_type, "application/json");
  const schema = responseFormat.schema as {
    properties: {
      matchScore: { minimum?: number; maximum?: number };
      scoreBreakdown: {
        properties: {
          matchedCount: { minimum?: number };
          requiredSkillCount: { minimum?: number };
        };
      };
    };
  };
  assert.equal(schema.properties.matchScore.minimum, 0);
  assert.equal(schema.properties.matchScore.maximum, 100);
  assert.equal(schema.properties.scoreBreakdown.properties.matchedCount.minimum, 0);
  assert.equal(
    schema.properties.scoreBreakdown.properties.requiredSkillCount.minimum,
    0
  );

  assert.ok(capturedOptions);
  assert.equal(typeof (capturedOptions as Record<string, unknown>).timeout_ms, "number");
  assert.deepEqual((capturedOptions as Record<string, unknown>).retries, {
    strategy: "none",
  });
  assert.ok((capturedOptions as Record<string, unknown>).signal instanceof AbortSignal);
});

test("invalid Gemini JSON falls back cleanly to deterministic analysis", async () => {
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => ({
      interactions: {
        async create() {
          return { status: "completed", output_text: "{not valid json" };
        },
      },
    }),
  });

  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "invalid-response");
  assert.equal(result.matchScore, analyzeJobFit(SAMPLE_INPUT).matchScore);
});

test("invalid Gemini response structure and unsupported claims are rejected", async () => {
  // Out-of-range score
  assert.equal(
    parseAndValidateGeminiOutput(JSON.stringify({ ...VALID_GEMINI_PAYLOAD, matchScore: 150 })),
    null
  );
  // matchedCount > requiredSkillCount
  assert.equal(
    parseAndValidateGeminiOutput(
      JSON.stringify({
        ...VALID_GEMINI_PAYLOAD,
        scoreBreakdown: { ...VALID_GEMINI_PAYLOAD.scoreBreakdown, matchedCount: 5, requiredSkillCount: 4 },
      })
    ),
    null
  );
  // Empty improvementSuggestions
  assert.equal(
    parseAndValidateGeminiOutput(
      JSON.stringify({ ...VALID_GEMINI_PAYLOAD, improvementSuggestions: [] })
    ),
    null
  );
  // Oversized skill string
  assert.equal(
    parseAndValidateGeminiOutput(
      JSON.stringify({ ...VALID_GEMINI_PAYLOAD, matchingSkills: ["x".repeat(81)] })
    ),
    null
  );
  // Unsupported hiring probability claim
  assert.equal(
    parseAndValidateGeminiOutput(
      JSON.stringify({
        ...VALID_GEMINI_PAYLOAD,
        improvementSuggestions: ["You have a 92% probability of getting hired."],
      })
    ),
    null
  );
  // Unsupported exact ATS score claim
  assert.equal(
    parseAndValidateGeminiOutput(
      JSON.stringify({
        ...VALID_GEMINI_PAYLOAD,
        scoreBreakdown: {
          ...VALID_GEMINI_PAYLOAD.scoreBreakdown,
          limitations: "This is your official ATS score.",
        },
      })
    ),
    null
  );

  // Full fallback path on invalid structure
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => ({
      interactions: {
        async create() {
          return { status: "completed", output_text: JSON.stringify({ matchScore: 42 }) };
        },
      },
    }),
  });

  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "invalid-response");
});

test("non-completed, missing, and unexpected interaction statuses fall back without parsing output_text", async () => {
  const nonCompletedStatuses: Array<string | undefined> = [
    "failed",
    "in_progress",
    "queued",
    "incomplete",
    "cancelled",
    "requires_action",
    "requires_continuation",
    undefined,
    "unexpected_custom_status",
  ];

  for (const status of nonCompletedStatuses) {
    const result = await analyzeWithFallback(SAMPLE_INPUT, {
      env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
      clientFactory: () => ({
        interactions: {
          async create() {
            return {
              status,
              output_text: JSON.stringify(VALID_GEMINI_PAYLOAD),
            };
          },
        },
      }),
    });

    assert.equal(
      result.analysisMethod,
      "deterministic-keyword-matching",
      `Expected deterministic fallback for status=${String(status)}`
    );
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.fallbackReason, "invalid-response");
  }
});

test("Gemini timeout aborts signal, falls back cleanly, and swallows late rejections safely", async () => {
  let receivedSignal: AbortSignal | undefined;
  let capturedDiag: unknown = null;
  let unhandledCount = 0;
  const onUnhandled = () => {
    unhandledCount += 1;
  };
  process.on("unhandledRejection", onUnhandled);

  try {
    const result = await analyzeWithFallback(SAMPLE_INPUT, {
      env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
      timeoutMs: 25,
      onErrorDiagnostic: (d) => {
        capturedDiag = d;
      },
      clientFactory: () => ({
        interactions: {
          async create(_params, options) {
            receivedSignal = options?.signal;
            await new Promise((resolve) => setTimeout(resolve, 60));
            throw new Error("Late rejection after timeout");
          },
        },
      }),
    });

    assert.equal(result.analysisMethod, "deterministic-keyword-matching");
    assert.equal(result.fallbackUsed, true);
    assert.equal(result.fallbackReason, "timeout");
    assert.deepEqual(capturedDiag, {
      errorClass: "TimeoutError",
      category: "timeout",
    });
    assert.equal("errorClass" in result, false);
    assert.equal("httpStatus" in result, false);
    assert.equal(receivedSignal?.aborted, true);
    // Abort must use the default AbortError reason, not a custom TimeoutError reason.
    assert.equal((receivedSignal?.reason as { name?: string } | undefined)?.name, "AbortError");

    // Wait past the late rejection to verify no unhandledRejection event fires.
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(unhandledCount, 0);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("native TimeoutError from SDK is classified as timeout fallback", async () => {
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => ({
      interactions: {
        async create() {
          throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
        },
      },
    }),
  });

  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "timeout");
});

test("Gemini API failure falls back cleanly and never exposes API keys or raw errors", async () => {
  const fakeSecret = "FAKE_TEST_SECRET_DO_NOT_EXPOSE_999";
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: fakeSecret, GEMINI_MODEL: "gemini-helium" },
    clientFactory: () => ({
      interactions: {
        async create() {
          throw new Error(`Upstream 500 error with key=${fakeSecret}`);
        },
      },
    }),
  });

  assert.equal(result.analysisMethod, "deterministic-keyword-matching");
  assert.equal(result.fallbackUsed, true);
  assert.equal(result.fallbackReason, "api-error");
  const serialized = JSON.stringify(result);
  assert.equal(serialized.includes(fakeSecret), false);
  assert.equal(serialized.includes("Upstream 500"), false);
});

test("API route exposes no secrets, sets no-store, and avoids logging or persistence", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;
  delete process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_MODEL;

  try {
    const res = await POST(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(SAMPLE_INPUT),
      })
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const bodyText = await res.text();
    const data = JSON.parse(bodyText);
    assert.equal(data.analysisMethod, "deterministic-keyword-matching");
    assert.equal(data.fallbackUsed, true);
    assert.equal(bodyText.includes("GEMINI_API_KEY"), false);
  } finally {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
    if (originalModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = originalModel;
  }

  const serverFiles = [
    "src/lib/analysis/gemini.ts",
    "src/app/api/analyze/route.ts",
  ];
  for (const relPath of serverFiles) {
    const content = fs.readFileSync(path.join(projectRoot, relPath), "utf8");
    assert.equal(/NEXT_PUBLIC_GEMINI_API_KEY/.test(content), false);
    assert.equal(/\bconsole\.(?:log|info|warn|error|debug)\b/.test(content), false);
    assert.equal(/\bnode:fs\b|\bfrom\s+["']fs["']/.test(content), false);
    assert.equal(/\blocalStorage\b|\bsessionStorage\b/.test(content), false);
  }
  const geminiSource = fs.readFileSync(
    path.join(projectRoot, "src/lib/analysis/gemini.ts"),
    "utf8"
  );
  assert.equal(/store:\s*false/.test(geminiSource), true);
});

test("classifyGeminiError maps allowlisted HTTP statuses, network, timeout, and unknown errors safely", async () => {
  const cases = [
    {
      input: { name: "CreateInteractionClientError", statusCode: 400, error: { status: "INVALID_ARGUMENT" } },
      expected: { errorClass: "CreateInteractionClientError", category: "invalid-request", httpStatus: 400, providerCode: "INVALID_ARGUMENT" },
    },
    {
      input: { name: "CreateInteractionClientError", statusCode: 401, error: { status: "UNAUTHENTICATED" } },
      expected: { errorClass: "CreateInteractionClientError", category: "authentication", httpStatus: 401, providerCode: "UNAUTHENTICATED" },
    },
    {
      input: { name: "CreateInteractionClientError", statusCode: 403, error: { status: "PERMISSION_DENIED" } },
      expected: { errorClass: "CreateInteractionClientError", category: "authorization", httpStatus: 403, providerCode: "PERMISSION_DENIED" },
    },
    {
      input: { name: "CreateInteractionClientError", statusCode: 404, error: { status: "NOT_FOUND" } },
      expected: { errorClass: "CreateInteractionClientError", category: "model-unavailable", httpStatus: 404, providerCode: "NOT_FOUND" },
    },
    {
      input: { name: "CreateInteractionClientError", statusCode: 429, error: { status: "RESOURCE_EXHAUSTED" } },
      expected: { errorClass: "CreateInteractionClientError", category: "quota", httpStatus: 429, providerCode: "RESOURCE_EXHAUSTED" },
    },
    {
      input: { name: "CreateInteractionServerError", statusCode: 503, error: { status: "UNAVAILABLE" } },
      expected: { errorClass: "CreateInteractionServerError", category: "server-error", httpStatus: 503, providerCode: "UNAVAILABLE" },
    },
    {
      input: { name: "ConnectionError" },
      expected: { errorClass: "ConnectionError", category: "network" },
    },
    {
      input: { name: "RequestTimeoutError" },
      expected: { errorClass: "RequestTimeoutError", category: "timeout" },
    },
    {
      input: new DOMException("ignored text", "TimeoutError"),
      expected: { errorClass: "TimeoutError", category: "timeout" },
    },
    {
      input: null,
      expected: { errorClass: "UnknownError", category: "unknown" },
    },
    {
      input: "raw string error",
      expected: { errorClass: "UnknownError", category: "unknown" },
    },
    {
      input: { name: "CustomLeakyErrorName" },
      expected: { errorClass: "UnknownError", category: "unknown" },
    },
  ];

  for (const c of cases) {
    assert.deepEqual(classifyGeminiError(c.input), c.expected);
  }

  // Secret-like text in message, body, data$, headers, stack, and non-allowlisted code must never leak.
  const secretMarker = "AIzaFakeSecretKeyMarker1234567890";
  const leakyError = Object.assign(new Error(`key=${secretMarker}`), {
    name: "CreateInteractionClientError",
    statusCode: 401,
    body: `{"error":"invalid ${secretMarker}"}`,
    data$: { raw: secretMarker },
    headers: { "x-goog-api-key": secretMarker },
    stack: `Error at ${secretMarker}`,
    error: { code: `bad code ${secretMarker}` },
  });

  const diag = classifyGeminiError(leakyError);
  assert.deepEqual(diag, {
    errorClass: "CreateInteractionClientError",
    category: "authentication",
    httpStatus: 401,
  });
  assert.equal(JSON.stringify(diag).includes(secretMarker), false);

  // Confirm diagnostic stays server-side only and is never exposed in public AnalyzeResponse.
  let capturedDiag: unknown = null;
  const result = await analyzeWithFallback(SAMPLE_INPUT, {
    env: { GEMINI_API_KEY: "mock-key-only", GEMINI_MODEL: "gemini-helium" },
    onErrorDiagnostic: (d) => {
      capturedDiag = d;
    },
    clientFactory: () => ({
      interactions: {
        async create() {
          throw leakyError;
        },
      },
    }),
  });

  assert.deepEqual(capturedDiag, {
    errorClass: "CreateInteractionClientError",
    category: "authentication",
    httpStatus: 401,
  });
  assert.equal(result.fallbackReason, "api-error");
  assert.equal("httpStatus" in result, false);
  assert.equal("providerCode" in result, false);
  assert.equal("errorClass" in result, false);
  assert.equal("fallbackDiagnostic" in result, false);
  assert.equal(JSON.stringify(result).includes(secretMarker), false);
});
