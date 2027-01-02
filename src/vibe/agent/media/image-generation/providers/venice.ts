import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { fetchPublicUrl } from "next-vibe/core/utils/ssrf-guard";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { isStreamAbort } from "../../../ai-stream/repository/run-state/constants";
import { resolveWalletProviderApiKey } from "../../../env";
import { compactImageForVision } from "../../shared/compact-vision-image";
import { readBoundedBody } from "../../shared/fixture-download";
import { IMAGE_TOOL_MAX_INPUT_BYTES } from "../../shared/image-format";
import { sendMediaOrder } from "../../shared/media-call-scope";
import {
  parseBase64DataUri,
  rejectMissingRemoteImage,
} from "../../shared/media-generation";
import { MediaRequestTrace } from "../../shared/media-request-trace";
import { pollDelay } from "../../shared/poll-delay";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "../../shared/provider-job-id";
import {
  describeOwnMediaPath,
  isDeadLinkKind,
} from "../../shared/remote-media-reference";
import { parseRetryAfterMs } from "../../shared/retry-after";
import { stoppedMediaCall } from "../../shared/stopped-media-call";
import { parseAspectRatio, snapAspectRatio } from "../aspect-ratio";
import { ImageSize } from "../enum";
import { scopedTranslation } from "../i18n";
import { readImageDimensions } from "../image-dimensions";
import {
  classifyImageProviderError,
  type ImageProviderFailureKindValue,
} from "../provider-error";
import { isHtmlReferenceContentType } from "../reference-probe";
import {
  VENICE_EDIT_REFERENCE_MAX_PIXELS,
  VENICE_GENERATION_PROMPT_LIMIT,
  VENICE_NATIVE_PROMPT_LIMIT,
} from "../venice-limits";

/**
 * Venice.ai image generation via its OpenAI-compatible endpoint, which offers
 * the larger sizes, and via Venice's own one for prompts longer than it takes.
 * `moderation: "low"` and `safe_mode: false` return adult content unblurred:
 * the model's content tier (UNCENSORED) already gates who can pick it, so
 * Venice must not second-guess that with a blur.
 */

const VENICE_IMAGES_URL = "https://api.venice.ai/api/v1/images/generations";
const VENICE_NATIVE_IMAGES_URL = "https://api.venice.ai/api/v1/image/generate";
const VENICE_IMAGE_EDIT_URL = "https://api.venice.ai/api/v1/image/edit";
const VENICE_QWEN_EDIT_PROMPT_LIMIT = 1500;
const VENICE_EDIT_REFERENCE_HEADER_CHARS = 128 * 1024;
const VENICE_RETRY_WAIT_MS = 3000;
// Venice asks for 30 s when a model is overloaded (edit 429, prod 2027-01-01).
const VENICE_RETRY_MAX_WAIT_MS = 30_000;

const NON_IMAGE_MEDIA_TYPE = /^(audio|video)\//i;

interface VeniceImageResponse {
  id?: string;
  data?: Array<{ b64_json?: string; url?: string }>;
  /** Base64 files, from /image/generate. */
  images?: string[];
  error?: string | { message?: string };
}

const veniceImageResponseSchema: z.ZodType<VeniceImageResponse> = z.object({
  id: z.string().optional(),
  data: z
    .array(
      z.object({
        b64_json: z.string().optional(),
        url: z.string().optional(),
      }),
    )
    .optional(),
  images: z.array(z.string()).optional(),
  error: z
    .union([z.string(), z.object({ message: z.string().optional() })])
    .optional(),
});

export type VeniceImageResponseEvidence = {
  status: number;
  contentViolation: boolean | null;
  blurred: boolean | null;
  editReference?: {
    kind: "inline" | "downloaded";
    decodedBytes: number;
    width: number | null;
    height: number | null;
    outputBytes: number;
  };
};

interface VeniceImageResult {
  imageUrl: string;
  providerJobId?: string;
  providerEdgeId?: string;
  submittedSize?: string;
  veniceResponseEvidence: VeniceImageResponseEvidence;
  refusal?: { kind: "contentPolicy"; message: string };
  /**
   * Venice billed this refused request although no image came back: an edit
   * refused for its prompt (HTTP 422) costs the full edit price.
   */
  providerChargedRefusal?: boolean;
}

const VeniceValidationField = z
  .object({ _errors: z.array(z.string()).min(1) })
  .optional()
  .catch(undefined);

// See https://docs.venice.ai/api-reference/endpoint/image/edit for the 400
// envelope. Keep field names separately and leave supplier values out of logs.
const VeniceEditValidationDetails = z.object({
  image: VeniceValidationField,
  prompt: VeniceValidationField,
  model: VeniceValidationField,
  modelId: VeniceValidationField,
  aspect_ratio: VeniceValidationField,
  safe_mode: VeniceValidationField,
  output_format: VeniceValidationField,
});

const VeniceEditErrorSchema = z.object({
  error: z
    .union([z.string(), z.object({ message: z.string().optional() })])
    .optional()
    .catch(undefined),
  details: z
    .union([z.string(), VeniceEditValidationDetails])
    .optional()
    .catch(undefined),
});

const nativeErrorCodeSchema = z.object({
  code: z
    .string()
    .regex(/^[A-Z][A-Z0-9_]{0,63}$/)
    .optional(),
});

/**
 * Every `size` Venice's images/generations accepts above 512 px (the schema is
 * a closed enum, no aspect_ratio / width / height). 3:2 and 2:3 are the only
 * way to get near 4:3 / 3:4: mapping those to the 16:9 sizes delivered a 4:7
 * image for a 3:4 request (prod 2026-11-16/18, lustify-v8 + chroma).
 */
const VENICE_SIZES = [
  { size: "1024x1024", ratio: 1 },
  { size: "1536x1024", ratio: 1.5 },
  { size: "1024x1536", ratio: 1024 / 1536 },
  { size: "1792x1024", ratio: 1.75 },
  { size: "1024x1792", ratio: 1024 / 1792 },
] as const;

function mapSizeToVenice(
  model: string,
  size: string,
  aspectRatio: string | undefined,
): string {
  const legacyRatio =
    size === ImageSize.LANDSCAPE_1792
      ? 1792 / 1024
      : size === ImageSize.PORTRAIT_1792
        ? 1024 / 1792
        : 1;
  const target =
    (aspectRatio ? parseAspectRatio(aspectRatio) : null) ?? legacyRatio;
  let best: string = VENICE_SIZES[0].size;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const entry of VENICE_SIZES) {
    // Chroma returned a generic 400 for the tall preset. Choose the next
    // closest portrait size from the endpoint's accepted presets.
    if (model === "chroma" && entry.size === "1024x1792") {
      continue;
    }
    const distance = Math.abs(Math.log(entry.ratio) - Math.log(target));
    if (distance < bestDistance) {
      best = entry.size;
      bestDistance = distance;
    }
  }
  return best;
}

/** Ratios every Venice model that takes `aspect_ratio` lists. */
const VENICE_NATIVE_RATIOS = ["1:1", "3:2", "2:3", "16:9", "9:16", "3:4"];
/** Longest side /image/generate renders for a model that takes pixels. */
const VENICE_NATIVE_MAX_SIDE = 1280;

/**
 * The shape of a request to /image/generate. Chroma takes pixels in steps of
 * eight; the other models we send there take a ratio and refuse pixels.
 */
function nativeShape(
  model: string,
  apiSize: string,
  aspectRatio: string | undefined,
): { width: number; height: number } | { aspect_ratio: string } {
  const requested = aspectRatio ?? apiSize.replace("x", ":");
  if (model !== "chroma") {
    return { aspect_ratio: snapAspectRatio(requested, VENICE_NATIVE_RATIOS) };
  }
  const ratio = parseAspectRatio(requested) ?? 1;
  if (ratio === 1) {
    return { width: 1024, height: 1024 };
  }
  const short =
    Math.round((VENICE_NATIVE_MAX_SIDE * Math.min(ratio, 1 / ratio)) / 8) * 8;
  return ratio > 1
    ? { width: VENICE_NATIVE_MAX_SIDE, height: short }
    : { width: short, height: VENICE_NATIVE_MAX_SIDE };
}

function errorMessageOf(data: VeniceImageResponse, status: number): string {
  if (typeof data.error === "string") {
    return data.error;
  }
  return data.error?.message ?? `HTTP ${status}`;
}

function readProviderEdgeId(headers: Headers): string | undefined {
  return headers.get("cf-ray")?.match(/^[0-9a-f]{16,32}-[a-z]{3}$/i)?.[0];
}

function readVeniceResponseEvidence(
  response: Response,
): VeniceImageResponseEvidence {
  const contentViolation = response.headers.get(
    "x-venice-is-content-violation",
  );
  const blurred = response.headers.get("x-venice-is-blurred");
  return {
    status: response.status,
    contentViolation:
      contentViolation === "true" || contentViolation === "false"
        ? contentViolation === "true"
        : null,
    blurred:
      blurred === "true" || blurred === "false" ? blurred === "true" : null,
  };
}

function describeVeniceImageFailure(
  providerMessage: string,
  status: number,
): {
  error: string;
  failureKind: ImageProviderFailureKindValue;
  reportedPolicySubject: "prompt" | null;
  reportedPolicyAuthority: "venice-or-model-provider" | null;
} {
  const promptPolicy = /^your prompt violates the content policy\b/i.test(
    providerMessage,
  );
  // Venice may append user text to the refusal reason.
  const error = promptPolicy
    ? "Prompt violates the provider content policy"
    : providerMessage;
  return {
    error,
    failureKind: classifyImageProviderError(`${error} (HTTP ${status})`),
    reportedPolicySubject: promptPolicy ? "prompt" : null,
    reportedPolicyAuthority:
      promptPolicy &&
      /\bvenice(?:\.ai)? or the model provider\b/i.test(providerMessage)
        ? "venice-or-model-provider"
        : null,
  };
}

/**
 * "The model is at capacity. Please try again later." (503, prod 2026-11-25
 * chroma) clears within seconds: one paced retry before the user sees an
 * outage. Nothing is billed for the refused attempt.
 */
async function sendWithBusyRetry(
  send: () => Promise<Response>,
  providerModel: string,
  logger: EndpointLogger,
  abortSignal: AbortSignal | undefined,
): Promise<{
  response: Response;
  attempts: number;
  firstStatus: number;
  firstRetryAfter: string | null;
  retryDelayMs: number | null;
  retryAfterExceedsBudget: boolean;
}> {
  const first = await send();
  const firstStatus = first.status;
  const firstRetryAfter = first.headers.get("retry-after");
  const once = {
    response: first,
    attempts: 1,
    firstStatus,
    firstRetryAfter,
    retryDelayMs: null,
    retryAfterExceedsBudget: false,
  };
  if (firstStatus !== 503 && firstStatus !== 429) {
    return once;
  }
  // Venice also accepts fractional seconds in its retry hints.
  const fractionalSeconds = /^\d+\.\d+$/.test(firstRetryAfter ?? "")
    ? Number(firstRetryAfter)
    : null;
  const waitMs =
    parseRetryAfterMs(first.headers) ??
    (fractionalSeconds === null
      ? VENICE_RETRY_WAIT_MS
      : fractionalSeconds * 1000);
  if (waitMs > VENICE_RETRY_MAX_WAIT_MS) {
    return { ...once, retryAfterExceedsBudget: true };
  }
  void first.body?.cancel().catch(() => undefined);
  await pollDelay(waitMs, first, abortSignal);
  const response = await send();
  // A retry that fails too is logged once, by the caller's API error.
  if (response.ok) {
    logger.error("[Venice Images] Busy, answered on the second request", {
      status: firstStatus,
      model: providerModel,
      waitMs,
    });
  }
  return { ...once, response, attempts: 2, retryDelayMs: waitMs };
}

export async function generateWithVenice(params: {
  providerModel: string;
  prompt: string;
  size: string;
  /** Requested W:H ratio; picks the closest Venice size when set. */
  aspectRatio?: string;
  /**
   * Reference image: a base64 data URI (own storage files, browser uploads;
   * see resolveMediaReference) or a public URL. When set, the Venice image
   * EDIT endpoint is used (image-to-image) and the bytes go to Venice as a
   * base64 string.
   */
  inputMediaUrl?: string | null;
  onProviderJobId?: (providerJobId: string) => void;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
  /** Caller abort signal (stream cancel, client disconnect, shutdown). */
  abortSignal?: AbortSignal;
}): Promise<ResponseType<VeniceImageResult>> {
  const {
    providerModel,
    prompt,
    size,
    aspectRatio,
    inputMediaUrl,
    onProviderJobId,
    logger,
    locale,
    fetchImpl: providerFetch,
    abortSignal,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  if (!resolveWalletProviderApiKey("veniceAI")) {
    return fail({
      message: t("post.errors.apiKeyNotConfigured"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  // /image/generate has an endpoint-wide limit. Venice Edit
  // validates each model separately; Qwen refused a 1540-character edit.
  const promptLimit = inputMediaUrl
    ? providerModel === "qwen-edit-uncensored"
      ? VENICE_QWEN_EDIT_PROMPT_LIMIT
      : undefined
    : VENICE_NATIVE_PROMPT_LIMIT;
  if (promptLimit !== undefined && prompt.length > promptLimit) {
    logger.error(
      inputMediaUrl
        ? "[Venice Images] Edit prompt exceeds model limit"
        : "[Venice Images] Generation prompt exceeds endpoint limit",
      {
        model: providerModel,
        promptLength: prompt.length,
        promptLimit,
        promptUtf8Bytes: Buffer.byteLength(prompt),
        requestedSize: size,
        requestedAspectRatio: aspectRatio,
        providerDispatched: false,
      },
    );
    return fail({
      message: t("post.errors.venicePromptTooLong", {
        limit: promptLimit,
        length: prompt.length,
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  if (inputMediaUrl) {
    return editWithVenice({
      providerModel,
      prompt,
      inputMediaUrl,
      aspectRatio,
      onProviderJobId,
      logger,
      locale,
      fetchImpl,
      abortSignal,
    });
  }

  const presetSize = mapSizeToVenice(providerModel, size, aspectRatio);
  const shape =
    prompt.length > VENICE_GENERATION_PROMPT_LIMIT
      ? nativeShape(providerModel, presetSize, aspectRatio)
      : undefined;
  const apiSize = !shape
    ? presetSize
    : "width" in shape
      ? `${String(shape.width)}x${String(shape.height)}`
      : shape.aspect_ratio;
  logger.debug("[Venice Images] Generating image", {
    model: providerModel,
    size: apiSize,
    promptLength: prompt.length,
  });

  try {
    const send = (): Promise<Response> =>
      sendMediaOrder(fetchImpl)(
        shape ? VENICE_NATIVE_IMAGES_URL : VENICE_IMAGES_URL,
        {
          method: "POST",
          headers: {
            // eslint-disable-next-line i18next/no-literal-string
            Authorization: `Bearer ${resolveWalletProviderApiKey("veniceAI")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            shape
              ? {
                  model: providerModel,
                  prompt,
                  ...shape,
                  format: "webp",
                  safe_mode: false,
                  hide_watermark: true,
                }
              : {
                  model: providerModel,
                  prompt,
                  n: 1,
                  size: apiSize,
                  response_format: "b64_json",
                  output_format: "webp",
                  moderation: "low",
                },
          ),
          ...(abortSignal ? { signal: abortSignal } : {}),
        },
      );
    const {
      response,
      attempts,
      firstStatus,
      firstRetryAfter,
      retryDelayMs,
      retryAfterExceedsBudget,
    } = await sendWithBusyRetry(send, providerModel, logger, abortSignal);
    // A gateway error page (HTML 502/503) is an outage, not a parse crash.
    const rawText = await response.text();
    let data: VeniceImageResponse;
    let responseWasJson = true;
    try {
      const parsed = veniceImageResponseSchema.safeParse(JSON.parse(rawText));
      if (parsed.success) {
        data = parsed.data;
      } else {
        responseWasJson = false;
        data = {
          error: `HTTP ${String(response.status)}: ${rawText.slice(0, 200)}`,
        };
      }
    } catch {
      responseWasJson = false;
      data = {
        error: `HTTP ${String(response.status)}: ${rawText.slice(0, 200)}`,
      };
    }
    if (!response.ok || data.error) {
      const failure = describeVeniceImageFailure(
        errorMessageOf(data, response.status),
        response.status,
      );
      const evidence = {
        ...failure,
        status: response.status,
        model: providerModel,
        size: apiSize,
        requestedSize: size,
        requestedAspectRatio: aspectRatio ?? null,
        promptLength: prompt.length,
        attempts,
        retryAfter: response.headers.get("retry-after"),
        providerStepEvidence: {
          firstStatus,
          firstRetryAfter,
          retryDelayMs,
          retryAfterExceedsBudget,
          responseWasJson,
        },
        providerJobId:
          extractHeaderRequestId(response.headers, [
            "x-venice-request-id",
            "x-request-id",
            "request-id",
            "cf-ray",
          ]) ?? null,
      };
      if (
        response.status === 422 &&
        failure.reportedPolicySubject === "prompt"
      ) {
        logger.info(OperationalOutcome.VENICE_IMAGE_PROMPT_REFUSED, {
          ...evidence,
          operation: "create",
        });
        return success({
          imageUrl: "",
          refusal: {
            kind: "contentPolicy",
            message: t("post.errors.providerPromptRejected"),
          },
          veniceResponseEvidence: readVeniceResponseEvidence(response),
        });
      }
      logger.error("[Venice Images] API error", evidence);
      return fail({
        // The status tells a refusal (400/403) from an outage (5xx/429).
        message: t("post.errors.externalServiceError", {
          message: `${failure.error} (HTTP ${String(response.status)})`,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const first = data.data?.[0];
    const base64 = first?.b64_json ?? data.images?.[0];
    const imageUrl = base64 ? `data:image/webp;base64,${base64}` : first?.url;
    if (!imageUrl) {
      logger.error("[Venice Images] No image in response");
      return fail({
        message: t("post.errors.noImageUrl"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const providerJobId =
      normalizeProviderJobId(data.id) ??
      extractHeaderRequestId(response.headers, [
        "x-venice-request-id",
        "x-request-id",
        "request-id",
      ]);
    const providerEdgeId = readProviderEdgeId(response.headers);
    if (providerJobId) {
      onProviderJobId?.(providerJobId);
    }

    logger.debug("[Venice Images] Image generated successfully", {
      providerJobId: providerJobId ?? null,
    });
    return success({
      imageUrl,
      providerJobId,
      providerEdgeId,
      submittedSize: apiSize,
      veniceResponseEvidence: readVeniceResponseEvidence(response),
    });
  } catch (error) {
    const stopped = stoppedMediaCall({
      error,
      signal: abortSignal,
      provider: "Venice",
      model: providerModel,
      locale,
      logger,
    });
    if (stopped) {
      return stopped;
    }
    const errorMessage = parseError(error).message;
    logger.error("[Venice Images] Request failed", {
      error: errorMessage,
      ...describeRequestFailure(error, abortSignal),
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}

/**
 * What a thrown value really was, so an empty or generic message is still
 * attributable: the error name, whether the caller's signal had aborted and
 * with what, and the native transport codes.
 */
function describeRequestFailure(
  // eslint-disable-next-line restricted/no-unknown -- a caught value can be anything
  error: unknown,
  abortSignal: AbortSignal | undefined,
): {
  errorName: string | null;
  errorCode: string | null;
  causeName: string | null;
  causeCode: string | null;
  callerSignalAborted: boolean;
  abortReason: string | null;
  isCallerAbortReason: boolean;
} {
  let abortReason: string | null = null;
  if (abortSignal?.aborted) {
    if (abortSignal.reason instanceof Error) {
      abortReason = isStreamAbort(abortSignal.reason)
        ? `${abortSignal.reason.name}:${abortSignal.reason.reason}:${abortSignal.reason.cancelSource ?? "none"}`
        : abortSignal.reason.name;
    } else if (abortSignal.reason !== undefined) {
      abortReason = typeof abortSignal.reason;
    }
  }
  const cause = error instanceof Error ? error.cause : undefined;
  return {
    errorName: error instanceof Error ? error.name : typeof error,
    errorCode: nativeErrorCodeSchema.safeParse(error).data?.code ?? null,
    causeName: cause instanceof Error ? cause.name : null,
    causeCode: nativeErrorCodeSchema.safeParse(cause).data?.code ?? null,
    callerSignalAborted: abortSignal?.aborted ?? false,
    abortReason,
    isCallerAbortReason:
      abortSignal?.aborted === true &&
      abortSignal.reason !== undefined &&
      error === abortSignal.reason,
  };
}

/** Map a Content-Type header to a safe image mime for the data URI. */
function imageMimeFromContentType(contentType: string | null): string {
  if (contentType?.startsWith("image/")) {
    return contentType.split(";")[0].trim();
  }
  // eslint-disable-next-line i18next/no-literal-string
  return "image/png";
}

function readEditError(text: string): {
  message?: string;
  bodyKind: "empty" | "non-json" | "json-without-message" | "json";
  invalidFields?: string[];
} {
  if (text.trim().length === 0) {
    return { bodyKind: "empty" };
  }
  try {
    const data = VeniceEditErrorSchema.safeParse(JSON.parse(text));
    if (!data.success) {
      return { bodyKind: "json-without-message" };
    }
    const { error, details } = data.data;
    const base = typeof error === "string" ? error : error?.message;
    const message = [base, typeof details === "string" ? details : undefined]
      .filter(Boolean)
      .join(": ");
    const invalidFields =
      details && typeof details !== "string"
        ? Object.entries(details).flatMap(([field, errors]) =>
            errors ? [field] : [],
          )
        : undefined;
    return {
      message: message || undefined,
      bodyKind: message ? "json" : "json-without-message",
      invalidFields,
    };
  } catch {
    return { bodyKind: "non-json" };
  }
}

/**
 * Venice.ai image EDIT (image-to-image) via POST /image/edit.
 *
 * The reference image arrives as a base64 data URI (decoded) or a public URL
 * (fetched SSRF-guarded via the fixture-aware fetchImpl) and is sent to Venice
 * as a base64 string in the JSON body. Venice returns the edited image as RAW BYTES (not JSON) on success,
 * so the result is wrapped as a data: URI for the repository to fetch and
 * upload to storage. `safe_mode: false` disables Venice's adult-content blur —
 * the model's UNCENSORED content tier already gates who can pick it.
 */
async function editWithVenice(params: {
  providerModel: string;
  prompt: string;
  inputMediaUrl: string;
  aspectRatio?: string;
  onProviderJobId?: (providerJobId: string) => void;
  logger: EndpointLogger;
  locale: CountryLanguage;
  fetchImpl: typeof globalThis.fetch;
  abortSignal?: AbortSignal;
}): Promise<ResponseType<VeniceImageResult>> {
  const {
    providerModel,
    prompt,
    inputMediaUrl,
    aspectRatio,
    onProviderJobId,
    logger,
    locale,
    fetchImpl,
    abortSignal,
  } = params;
  const { t } = scopedTranslation.scopedT(locale);

  logger.debug("[Venice Images] Editing image", {
    model: providerModel,
    promptLength: prompt.length,
  });

  const startedAt = performance.now();
  let phase:
    | "reference-headers"
    | "reference-body"
    | "edit-headers"
    | "edit-body" = "reference-headers";
  let editResponse: Response | undefined;
  try {
    // The repository hands over own storage files (and browser uploads) as
    // a base64 data URI: decode it, never fetch it. Only a public third-party
    // URL is fetched, SSRF-guarded and fixture-aware.
    let refBase64: string;
    let referenceMimeType: string;
    const refuseNonImageReference = (mimeType: string): ResponseType<never> =>
      withRouteFailureSource(
        fail({
          message: t("post.inputMediaUrl.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        }),
        "handler-result",
        "venice-edit-reference-type-unsupported",
        {
          model: providerModel,
          mediaType: mimeType.split("/")[0]?.toLowerCase(),
        },
      );
    const inline = parseBase64DataUri(inputMediaUrl);
    if (inline) {
      if (NON_IMAGE_MEDIA_TYPE.test(inline.mimeType)) {
        return refuseNonImageReference(inline.mimeType);
      }
      refBase64 = inline.base64;
      referenceMimeType = inline.mimeType;
    } else {
      const referenceFetchEvidence: {
        redirectHops: number | null;
        guardRefusal: string | null;
      } = { redirectHops: null, guardRefusal: null };
      const refRes = await fetchPublicUrl(
        inputMediaUrl,
        fetchImpl,
        abortSignal ? { signal: abortSignal } : {},
        ({ redirectHops, refusal }) => {
          referenceFetchEvidence.redirectHops = redirectHops;
          referenceFetchEvidence.guardRefusal = refusal;
        },
      );
      if (!refRes?.ok) {
        const refUrl = URL.canParse(inputMediaUrl)
          ? new URL(inputMediaUrl)
          : null;
        const ownPath = describeOwnMediaPath(refUrl);
        if (
          refRes?.status === 404 &&
          referenceFetchEvidence.redirectHops === 0 &&
          isDeadLinkKind(ownPath.ownPathKind)
        ) {
          void refRes.body?.cancel().catch(() => undefined);
          return rejectMissingRemoteImage("venice-edit", locale, logger);
        }
        logger.error("[Venice Images] Reference image fetch failed", {
          status: refRes?.status ?? null,
          blocked: refRes === null,
          host: refUrl?.host ?? null,
          referenceKind: inputMediaUrl.startsWith("data:")
            ? "invalid-inline-image"
            : !refUrl
              ? "malformed-url"
              : refUrl.protocol === "http:" || refUrl.protocol === "https:"
                ? "http-url"
                : "unsupported-scheme",
          ...ownPath,
          contentType: refRes?.headers.get("content-type") ?? null,
          model: providerModel,
          providerStepEvidence: referenceFetchEvidence,
        });
        void refRes?.body?.cancel().catch(() => undefined);
        return fail({
          message: t("post.errors.referenceUnreachable", {
            host: refUrl?.host ?? "-",
            status: String(refRes?.status ?? "-"),
          }),
          // The repository passes NOT_FOUND through as the link problem.
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const contentType = refRes.headers.get("content-type")?.trim() ?? "";
      if (NON_IMAGE_MEDIA_TYPE.test(contentType)) {
        void refRes.body?.cancel().catch(() => undefined);
        return refuseNonImageReference(contentType);
      }
      if (isHtmlReferenceContentType(contentType)) {
        void refRes.body?.cancel().catch(() => undefined);
        logger.info(OperationalOutcome.VENICE_EDIT_WEB_PAGE_REFERENCE, {
          model: providerModel,
          status: refRes.status,
        });
        return fail({
          message: t("post.errors.referenceNotImage", {
            host: URL.parse(inputMediaUrl)?.host ?? "-",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        });
      }
      phase = "reference-body";
      const body = await readBoundedBody(refRes, IMAGE_TOOL_MAX_INPUT_BYTES);
      if (body.tooLarge) {
        const sizeMb =
          (body.declaredByteLength ?? body.byteLength) / (1024 * 1024);
        return fail({
          message: t("post.errors.referenceFileTooLarge", {
            sizeMb: sizeMb.toFixed(1),
            maxMb: String(IMAGE_TOOL_MAX_INPUT_BYTES / (1024 * 1024)),
            model: "Venice",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        });
      }
      refBase64 = body.data.toString("base64");
      referenceMimeType = contentType;
    }

    // Sample the encoded header first to avoid decoding another full copy
    // for images whose dimensions are near the start of the file.
    const referenceDimensions =
      readImageDimensions(
        Buffer.from(
          refBase64.slice(0, VENICE_EDIT_REFERENCE_HEADER_CHARS),
          "base64",
        ),
      ) ?? readImageDimensions(Buffer.from(refBase64, "base64"));
    if (
      referenceDimensions &&
      referenceDimensions.width * referenceDimensions.height >
        VENICE_EDIT_REFERENCE_MAX_PIXELS
    ) {
      const { width, height } = referenceDimensions;
      logger.info(OperationalOutcome.REFERENCE_IMAGE_OUT_OF_LIMITS, {
        tool: "venice-edit",
        providerModel,
        violation: "tooLarge",
        width,
        height,
        maxPixels: VENICE_EDIT_REFERENCE_MAX_PIXELS,
      });
      return fail({
        message: t("post.errors.referenceTooLarge", {
          model: "Venice",
          width: String(width),
          height: String(height),
          maxMegapixels: String(VENICE_EDIT_REFERENCE_MAX_PIXELS / 1_000_000),
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      });
    }

    // The reference goes out in the user's own shape. Venice's black edit
    // frame does not depend on it: it came back for square, 3:2 and tall
    // references alike, while tall ones also edit fine (prod 2026-12).
    const userReferenceBytes = Buffer.byteLength(refBase64, "base64");
    phase = "edit-headers";
    let editRequestStartedAt = performance.now();
    const sendEdit = (image: string): Promise<Response> =>
      sendMediaOrder(fetchImpl)(VENICE_IMAGE_EDIT_URL, {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${resolveWalletProviderApiKey("veniceAI")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: providerModel,
          prompt,
          image,
          aspect_ratio: aspectRatio,
          safe_mode: false,
          output_format: "webp",
        }),
        ...(abortSignal ? { signal: abortSignal } : {}),
      });
    const originalReferenceBase64Chars = refBase64.length;
    const sentEdit = await sendWithBusyRetry(
      () => sendEdit(refBase64),
      providerModel,
      logger,
      abortSignal,
    );
    let response = sentEdit.response;
    editResponse = response;
    if (
      response.status === 413 &&
      isHtmlReferenceContentType(response.headers.get("content-type") ?? "") &&
      !abortSignal?.aborted
    ) {
      // The gateway rejected the request body before the edit ran. Preserve
      // the original upload and resize only the copy sent to Venice.
      const compacted = await compactImageForVision(
        Buffer.from(refBase64, "base64"),
        referenceMimeType,
        logger,
      );
      if (compacted.compacted && !abortSignal?.aborted) {
        logger.error(
          "[Venice Images] Edit gateway rejected the original request body",
          {
            status: response.status,
            model: providerModel,
            originalReferenceBase64Chars,
            compactedReferenceBytes: compacted.bytes.byteLength,
            providerEdgeId: readProviderEdgeId(response.headers),
          },
        );
        void response.body?.cancel().catch(() => undefined);
        refBase64 = compacted.bytes.toString("base64");
        editRequestStartedAt = performance.now();
        response = await sendEdit(refBase64);
      }
    }
    editResponse = response;
    const editHeadersAt = performance.now();
    phase = "edit-body";
    const providerJobId = extractHeaderRequestId(response.headers, [
      "x-venice-request-id",
      "x-request-id",
      "request-id",
    ]);
    const providerEdgeId = readProviderEdgeId(response.headers);
    const editResponseEvidence = {
      providerStepEvidence: {
        model: providerModel,
        requestedAspectRatio: aspectRatio ?? null,
        providerJobId: providerJobId ?? null,
        providerEdgeId: providerEdgeId ?? null,
        responseHeadersMs: Math.round(editHeadersAt - editRequestStartedAt),
        retryAfter: response.headers.get("retry-after"),
        firstStatus: sentEdit.firstStatus,
        retryDelayMs: sentEdit.retryDelayMs,
        referenceKind: inline ? "inline" : "downloaded",
        referenceBase64Chars: refBase64.length,
        ...(refBase64.length !== originalReferenceBase64Chars && {
          originalReferenceBase64Chars,
        }),
        promptLength: prompt.length,
        contentType:
          response.headers.get("content-type")?.split(";")[0] ?? null,
      },
    };

    if (!response.ok) {
      const responseText = await response.text();
      const parsed = readEditError(responseText);
      const failure = describeVeniceImageFailure(
        parsed.message ?? `HTTP ${response.status}`,
        response.status,
      );
      const evidence = {
        ...failure,
        status: response.status,
        providerStepEvidence: {
          ...editResponseEvidence.providerStepEvidence,
          responseBodyKind: parsed.bodyKind,
          responseBytes: Buffer.byteLength(responseText),
          responseBodyMs: Math.round(performance.now() - editHeadersAt),
          invalidFields: parsed.invalidFields ?? [],
          referenceDimensions: referenceDimensions
            ? {
                width: referenceDimensions.width,
                height: referenceDimensions.height,
              }
            : null,
        },
      };
      if (
        response.status === 422 &&
        failure.reportedPolicySubject === "prompt"
      ) {
        logger.info(OperationalOutcome.VENICE_IMAGE_PROMPT_REFUSED, {
          ...evidence,
          operation: "edit",
        });
        return success({
          imageUrl: "",
          ...(providerJobId ? { providerJobId } : {}),
          refusal: {
            kind: "contentPolicy",
            message: t("post.errors.providerPromptRejected"),
          },
          providerChargedRefusal: true,
          veniceResponseEvidence: readVeniceResponseEvidence(response),
        });
      }
      logger.error("[Venice Images] Edit API error", evidence);
      if (
        (response.status === 400 || response.status === 422) &&
        parsed.invalidFields?.length === 1 &&
        parsed.invalidFields.includes("image")
      ) {
        return fail({
          message: t("post.errors.referenceUnreadable", { model: "Venice" }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        });
      }
      return fail({
        message: t("post.errors.externalServiceError", {
          message: `${failure.error} (HTTP ${String(response.status)})`,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    // Success: body is raw image bytes, not JSON. Wrap as a data: URI so the
    // repository's storage-upload step fetches + persists it (never inlined
    // into model context).
    const outArrayBuf = await response.arrayBuffer();
    if (outArrayBuf.byteLength === 0) {
      logger.error(
        "[Venice Images] Edit returned empty body",
        editResponseEvidence,
      );
      return fail({
        message: t("post.errors.noImageUrl"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const outBase64 = Buffer.from(new Uint8Array(outArrayBuf)).toString(
      "base64",
    );
    const mime = imageMimeFromContentType(response.headers.get("content-type"));
    const imageUrl = `data:${mime};base64,${outBase64}`;

    if (providerJobId) {
      onProviderJobId?.(providerJobId);
    }

    logger.debug("[Venice Images] Image edited successfully", {
      providerJobId: providerJobId ?? null,
    });
    return success({
      imageUrl,
      providerJobId,
      providerEdgeId,
      veniceResponseEvidence: {
        ...readVeniceResponseEvidence(response),
        editReference: {
          kind: inline ? "inline" : "downloaded",
          decodedBytes: userReferenceBytes,
          width: referenceDimensions?.width ?? null,
          height: referenceDimensions?.height ?? null,
          outputBytes: outArrayBuf.byteLength,
        },
      },
    });
  } catch (error) {
    const stopped = stoppedMediaCall({
      error,
      signal: abortSignal,
      provider: "Venice",
      model: providerModel,
      locale,
      logger,
    });
    if (stopped) {
      return stopped;
    }
    const errorMessage = parseError(error).message;
    logger.error("[Venice Images] Edit request failed", {
      model: providerModel,
      phase,
      elapsedMs: Math.round(performance.now() - startedAt),
      status: editResponse?.status ?? null,
      providerJobId: extractHeaderRequestId(editResponse?.headers) ?? null,
      providerEdgeId: editResponse
        ? (readProviderEdgeId(editResponse.headers) ?? null)
        : null,
      error: errorMessage,
      ...describeRequestFailure(error, abortSignal),
    });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
