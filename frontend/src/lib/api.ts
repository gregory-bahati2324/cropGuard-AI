import type { AdvisoryResponse, ChatHistoryTurn, KnowledgeDocsResponse, KnowledgeVersion, Language, Prediction } from "../types";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "http://localhost:8000";
const TIMEOUT_MS = 20_000;
// predictLeaf is called far more aggressively by the live detector (roughly
// once a second) than by a one-off upload, so it gets a shorter timeout —
// a slow response there should just be skipped, not left hanging.
const PREDICT_TIMEOUT_MS = 180_000;

class ApiError extends Error {}

/** Machine-readable reasons the backend can reject a /predict call with —
 * see backend/app/inference.py UnsupportedCropError. Used to drive the
 * live detector's HUD without parsing English error prose on every frame. */
export type PredictionRejectionReason = "no_leaf" | "unsupported_crop" | "condition_unclear" | "model_unavailable";

const KNOWN_REASONS: PredictionRejectionReason[] = ["no_leaf", "unsupported_crop", "condition_unclear", "model_unavailable"];

/** Thrown for an expected, structured /predict rejection (no leaf in
 * frame, unsupported crop, models not loaded, etc.) — as opposed to a
 * network failure or a genuinely unexpected server error, which stay
 * plain ApiErrors. Callers that want the reason-based HUD behavior should
 * catch this specifically before falling back to a generic ApiError catch. */
class PredictionRejectedError extends ApiError {
  reason: PredictionRejectionReason;
  crop: string | null;

  constructor(reason: PredictionRejectionReason, crop: string | null, message: string) {
    super(message);
    this.name = "PredictionRejectedError";
    this.reason = reason;
    this.crop = crop;
  }
}

async function withTimeout<T>(promise: Promise<T>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await promise;
  } finally {
    clearTimeout(timer);
  }
}

async function parseErrorDetail(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
    if (typeof body?.detail?.message === "string") return body.detail.message;
    return JSON.stringify(body);
  } catch {
    return response.statusText || `HTTP ${response.status}`;
  }
}

/** Parses a failed /predict response into a PredictionRejectedError when
 * the backend sent its structured {reason, message, crop} shape, or a
 * plain ApiError otherwise (e.g. a 400/500 that isn't prediction-specific). */
async function throwPredictError(response: Response): Promise<never> {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Non-JSON error body — fall through to the generic case below.
  }

  const detail = (body as { detail?: unknown } | null)?.detail;
  if (detail && typeof detail === "object") {
    const { reason, message, crop } = detail as { reason?: string; message?: string; crop?: string | null };
    if (reason && KNOWN_REASONS.includes(reason as PredictionRejectionReason)) {
      throw new PredictionRejectedError(reason as PredictionRejectionReason, crop ?? null, message || reason);
    }
  }

  const message = typeof detail === "string" ? detail : response.statusText || `HTTP ${response.status}`;
  throw new ApiError(`Prediction failed: ${message}`);
}

/** Sends a photo (from camera capture, live-detection frame, OR gallery
 * upload — all three are handled identically) to POST /predict and
 * returns the parsed prediction.
 *
 * Throws PredictionRejectedError for expected rejections (no leaf,
 * unsupported crop, etc.) and plain ApiError for network/timeout/
 * unexpected-server-error cases — see PredictionRejectedError above. */
export async function predictLeaf(
  imageBlob: Blob,
  options: { filename?: string; confidence?: number; timeoutMs?: number } = {},
): Promise<Prediction> {
  const { filename = "leaf.jpg", confidence, timeoutMs = PREDICT_TIMEOUT_MS } = options;

  const form = new FormData();
  form.append("file", imageBlob, filename);

  const params = new URLSearchParams();
  if (confidence !== undefined) params.set("confidence", String(confidence));
  const query = params.toString() ? `?${params.toString()}` : "";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/predict${query}`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
  } catch (e) {
    clearTimeout(timer);
    throw new ApiError(e instanceof DOMException && e.name === "AbortError" ? "Request timed out." : "Could not reach the server.");
  }
  clearTimeout(timer);

  if (!response.ok) {
    await throwPredictError(response);
  }
  return (await response.json()) as Prediction;
}

/** GET /knowledge-version — tiny response, safe to call often to check
 * whether the cached knowledge docs need refreshing. */
export async function getKnowledgeVersion(): Promise<KnowledgeVersion> {
  const response = await withTimeout(fetch(`${BASE_URL}/knowledge-version`));
  if (!response.ok) throw new ApiError(`Failed to check knowledge version: ${response.status}`);
  return (await response.json()) as KnowledgeVersion;
}

/** GET /knowledge-docs — full offline reference doc set, only called when
 * the cached version doesn't match the server's. */
export async function getKnowledgeDocs(): Promise<KnowledgeDocsResponse> {
  const response = await withTimeout(fetch(`${BASE_URL}/knowledge-docs`));
  if (!response.ok) throw new ApiError(`Failed to fetch knowledge docs: ${response.status}`);
  return (await response.json()) as KnowledgeDocsResponse;
}

/** POST /advisory-chat — used both for the main diagnosis explanation
 * (question omitted) and for follow-up chat questions. `history` carries
 * the earlier turns of the same chat conversation (oldest first) so the
 * backend/LLM can answer with memory of what was already discussed —
 * omit it (or pass none) for the initial diagnosis explanation. */
export async function getAdvisory(params: {
  label: string;
  question?: string;
  language?: Language;
  history?: ChatHistoryTurn[];
}): Promise<AdvisoryResponse> {
  const response = await withTimeout(
    fetch(`${BASE_URL}/advisory-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: params.label,
        question: params.question,
        language: params.language ?? "en",
        history: params.history ?? [],
      }),
    }),
  );
  if (!response.ok) {
    throw new ApiError(`Advisory request failed: ${await parseErrorDetail(response)}`);
  }
  return (await response.json()) as AdvisoryResponse;
}

export { ApiError, PredictionRejectedError };
