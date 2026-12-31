import { analyzeWithFallback } from "@/lib/analysis/gemini";
import { MAX_REQUEST_BYTES, validateAnalyzeRequest } from "@/lib/analysis/validation";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function jsonError(status: number, error: string, fieldErrors: Record<string, string> = {}) {
  return Response.json(
    { error, fieldErrors },
    { status, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonError(415, "Content-Type must be application/json.");
  }

  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_REQUEST_BYTES) {
      return jsonError(413, "Request payload exceeds the maximum allowed size.");
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonError(400, "Unable to read request body.");
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_REQUEST_BYTES) {
    return jsonError(413, "Request payload exceeds the maximum allowed size.");
  }

  let parsedPayload: unknown;
  try {
    parsedPayload = JSON.parse(rawBody);
  } catch {
    return jsonError(400, "Request body contains malformed JSON.");
  }

  const validation = validateAnalyzeRequest(parsedPayload);
  if (!validation.ok) {
    return Response.json(validation.body, {
      status: validation.status,
      headers: NO_STORE_HEADERS,
    });
  }

  const result = await analyzeWithFallback(validation.data);
  return Response.json(result, {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}
