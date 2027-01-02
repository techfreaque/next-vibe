import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { reconcileCutOffStepCost } from "../../../ai-stream/repository/errors/cut-off-cost";
import {
  hasWellFormedSignedFileParams,
  SIGNED_FILE_SIG_PARAM,
} from "../../../chat/storage/signed-file-url-params";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { mediaRefusalProvider } from "../../../models/pricing/media-refusal";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import { sendMediaOrder } from "../../shared/media-call-scope";
import {
  isRetryablePollStatus,
  MediaJobPoll,
} from "../../shared/media-job-poll";
import {
  MediaRequestTrace,
  recordMediaProviderAnswer,
} from "../../shared/media-request-trace";
import {
  MEDIA_RECEIPT_DELAYS_MS,
  resolveOpenRouterUsageCost,
} from "../../shared/openrouter-usage-cost";
import { pollDelay } from "../../shared/poll-delay";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
  readProviderResponseDate,
} from "../../shared/provider-job-id";
import { scopedTranslation } from "../i18n";
import { prepareInlineFrameImage } from "./inline-frame-image";
import { withPendingVideoJob } from "./pending-job";

type VideoProviderError =
  | string
  | {
      message?: string;
      code?: number;
      metadata?: {
        routing_funnel?: {
          step?: string;
          endpoint_count?: number;
          reason?: string;
        }[];
      };
    }
  | null;

const videoProviderErrorSchema: z.ZodType<VideoProviderError> = z.union([
  z.string(),
  z.object({
    message: z.string().optional(),
    code: z.number().optional(),
    metadata: z
      .object({
        routing_funnel: z
          .array(
            z.object({
              step: z.string().optional(),
              endpoint_count: z.number().optional(),
              reason: z.string().optional(),
            }),
          )
          .optional(),
      })
      .optional(),
  }),
  z.null(),
]);

const openRouterVideoSubmitResponseSchema: z.ZodType<OpenRouterVideoSubmitResponse> =
  z.object({
    id: z.string().optional().default(""),
    polling_url: z.string().optional().default(""),
    status: z.string().optional().default(""),
    generation_id: z.string().optional(),
    error: videoProviderErrorSchema.optional(),
    unsigned_urls: z.array(z.string()).optional(),
    usage: z
      .object({
        cost: z.number().optional(),
        is_byok: z.boolean().optional(),
      })
      .optional(),
  });

const openRouterVideoStatusResponseSchema: z.ZodType<OpenRouterVideoStatusResponse> =
  z.object({
    id: z.string().optional().default(""),
    polling_url: z.string().optional().default(""),
    status: z.enum([
      "pending",
      "in_progress",
      "completed",
      "failed",
      "cancelled",
      "expired",
    ]),
    generation_id: z.string().optional(),
    error: videoProviderErrorSchema.optional(),
    unsigned_urls: z.array(z.string()).optional(),
    usage: z
      .object({
        cost: z.number().optional(),
        is_byok: z.boolean().optional(),
      })
      .optional(),
  });

// A linked provider key can change outside this process. Recheck after five minutes.
const missingLinkedKey = new Map<string, number>();
let openRouterAccount: string | undefined;
const LINKED_KEY_RECHECK_MS = 5 * 60_000;
/**
 * OpenRouter writes video refusal /generation stats slightly after the failed
 * poll settles (prod 2026-12-14 00:37 yvawMYAHqjDy1IlR: all 5 attempts in the
 * 5 s chat-stop window answered HTTP 404 before stats appeared). ~11 s total.
 */
function requiresLinkedKey(error?: VideoProviderError): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const steps = error.metadata?.routing_funnel;
  return (
    Array.isArray(steps) &&
    steps.some(
      (step) =>
        step?.step === "Add BYOK Endpoints" &&
        step.endpoint_count === 0 &&
        typeof step.reason === "string" &&
        /byok-only/i.test(step.reason) &&
        /you have no .*key/i.test(step.reason),
    )
  );
}

function providerErrorMessage(error?: VideoProviderError): string | undefined {
  const message = typeof error === "string" ? error : error?.message;
  return typeof message === "string" ? message : undefined;
}

interface OpenRouterVideoSubmitResponse {
  id: string;
  polling_url: string;
  status: string;
  generation_id?: string;
  error?: VideoProviderError;
  unsigned_urls?: string[];
  usage?: { cost?: number; is_byok?: boolean };
}

interface OpenRouterVideoRequestBody {
  model: string;
  prompt: string;
  duration?: number;
  aspect_ratio?: string;
  resolution?: string;
  frame_images?: Array<{
    type: "image_url";
    frame_type: "first_frame" | "last_frame";
    image_url: { url: string };
  }>;
  input_references?: Array<
    | { type: "image_url"; image_url: { url: string } }
    | { type: "audio_url"; audio_url: { url: string } }
    | { type: "video_url"; video_url: { url: string } }
  >;
  generate_audio?: boolean;
  negative_prompt?: string;
  negativePrompt?: string;
}

type FrameImageRole = "first" | "last" | "reference";

type OpenRouterVideoPolicyRefusal = {
  policyRefused: true;
  stage: "submit" | "poll";
  providerJobId: string | null;
  providerRequestId: string | null;
  httpStatus: number;
  policySubject?: string;
  upstreamCostUsd?: number;
};

/** Leading provider wording of an error reason, without quoted or trailing detail. */
export function providerReasonPrefix(
  reason: string | undefined,
): string | null {
  const unwrapped = reason
    ?.trim()
    .replace(/^(?:HTTP\s+\d{3}|Provider returned error)\s*:\s*/i, "");
  const prefix =
    unwrapped
      ?.split(/["'`:.\n]/, 1)[0]
      ?.trim()
      .slice(0, 80) ?? "";
  return prefix === "" ? null : prefix;
}

/**
 * Frames for a route that takes images only as frames (`referenceImages:
 * false`): without an explicit first frame, the first guiding image becomes
 * the first frame, the way a single-image provider seeds its clip. Any other
 * guiding image cannot be sent and is counted for an honest refusal.
 */
export function routeFrameReferences(
  frameReferences:
    | ReadonlyArray<{ url: string; role?: FrameImageRole }>
    | undefined,
  supportedFrameImages: readonly string[] | undefined,
  referenceImages: false | undefined,
): {
  frames: Array<{ url: string; role?: FrameImageRole }>;
  refusedImageReferences: number;
} {
  const frames = [...(frameReferences ?? [])];
  if (referenceImages !== false) {
    return { frames, refusedImageReferences: 0 };
  }
  const isImageReference = (frame: {
    url: string;
    role?: FrameImageRole;
  }): boolean =>
    (frame.role === undefined || frame.role === "reference") &&
    detectMediaKind(frame.url) === "image_url";
  let promoteIndex = -1;
  if (
    supportedFrameImages?.includes("first_frame") &&
    !frames.some((frame) => frame.role === "first")
  ) {
    promoteIndex = frames.findIndex(isImageReference);
  }
  const routed = frames.map((frame, index) =>
    index === promoteIndex ? { url: frame.url, role: "first" as const } : frame,
  );
  return {
    frames: routed,
    refusedImageReferences: routed.filter(isImageReference).length,
  };
}

/**
 * Auto-detect the OpenRouter input-reference kind from the URL file extension.
 * .mp4/.webm/.mov → video, audio files → audio, everything else → image.
 */
export function detectMediaKind(
  url: string,
): "image_url" | "audio_url" | "video_url" {
  if (url.startsWith("data:video/")) {
    return "video_url";
  }
  if (url.startsWith("data:audio/")) {
    return "audio_url";
  }
  if (url.startsWith("data:")) {
    return "image_url";
  }
  const clean = url.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  if (/\.(mp4|webm|mov)$/.test(clean)) {
    return "video_url";
  }
  if (/\.(mp3|wav|m4a|ogg|flac)$/.test(clean)) {
    return "audio_url";
  }
  return "image_url";
}

interface OpenRouterVideoStatusResponse {
  id: string;
  polling_url: string;
  status:
    | "pending"
    | "in_progress"
    | "completed"
    | "failed"
    | "cancelled"
    | "expired";
  generation_id?: string;
  error?: VideoProviderError;
  unsigned_urls?: string[];
  usage?: { cost?: number; is_byok?: boolean };
}

// Real interval always — pollDelay() collapses to 10ms on REPLAY.
// Video gen can take 1-5 minutes; 5s × 120 = 10 min ceiling.
const POLL_INTERVAL_MS = 5000;

export async function generateVideoWithOpenRouter(params: {
  providerModel: string;
  prompt: string;
  durationSeconds?: number;
  aspectRatio?: string;
  resolution?: string;
  frameReferences?: Array<{ url: string; role?: FrameImageRole }>;
  negativePrompt?: string;
  generateAudio?: boolean;
  supportedFrameImages?: readonly string[];
  /** false: images only as frames (see ModelProviderConfigVideoBased). */
  referenceImages?: false;
  /** Display name for messages to the caller (default: providerModel). */
  modelName?: string;
  allowedPassthroughParameters?: readonly string[];
  onProviderJobId?: (providerJobId: string) => void | Promise<void>;
  logger: EndpointLogger;
  locale: CountryLanguage;
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  ResponseType<
    | OpenRouterVideoPolicyRefusal
    | {
        videoUrl: string;
        /** Real charge of the job in USD (no markup), when reported. */
        upstreamCostUsd?: number;
        downloadHeaders?: Record<string, string>;
        providerJobId?: string;
      }
  >
> {
  const {
    providerModel,
    prompt,
    durationSeconds,
    aspectRatio,
    resolution,
    frameReferences,
    negativePrompt,
    generateAudio,
    supportedFrameImages,
    referenceImages,
    modelName,
    allowedPassthroughParameters,
    onProviderJobId,
    logger,
    locale,
    fetchImpl: providerFetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  const accountKey = agentEnv.OPENROUTER_API_KEY;
  if (!accountKey) {
    return fail({
      message: t("post.errors.notConfigured", {
        label: "OpenRouter",
        envKey: "OPENROUTER_API_KEY",
        url: "https://openrouter.ai/keys",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  if (openRouterAccount !== accountKey) {
    missingLinkedKey.clear();
    openRouterAccount = accountKey;
  }
  const unavailableModel = (): ReturnType<typeof fail> =>
    fail({
      message: t("post.errors.providerUnsupported", { label: providerModel }),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  if ((missingLinkedKey.get(providerModel) ?? 0) > Date.now()) {
    return unavailableModel();
  }
  const headers = {
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${accountKey}`,
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    "HTTP-Referer": "https://unbottled.ai",
    // eslint-disable-next-line i18next/no-literal-string
    "X-Title": "Unbottled AI",
  };

  const body: OpenRouterVideoRequestBody = { model: providerModel, prompt };
  if (durationSeconds !== undefined) {
    body.duration = durationSeconds;
  }
  if (aspectRatio) {
    body.aspect_ratio = aspectRatio;
  }
  if (resolution) {
    body.resolution = resolution;
  }
  // OpenRouter splits image inputs into two arrays:
  //  - frame_images: EXACT bookend frames. Schema (all three fields required):
  //      { type: "image_url", frame_type: "first_frame"|"last_frame",
  //        image_url: { url } }
  //    The `type` literal is "image_url" (the part kind), the first/last
  //    discriminator lives under `frame_type`, image_url is an OBJECT { url }.
  //  - input_references: guiding assets. Schema:
  //      { type: <kind>, <kind>: { url } } where kind is auto-detected
  //      (image_url/audio_url/video_url) from the URL extension.
  const frameImageParts: NonNullable<
    OpenRouterVideoRequestBody["frame_images"]
  > = [];
  const inputReferenceParts: NonNullable<
    OpenRouterVideoRequestBody["input_references"]
  > = [];
  const routedFrames = routeFrameReferences(
    frameReferences,
    supportedFrameImages,
    referenceImages,
  );
  if (routedFrames.refusedImageReferences > 0) {
    // Refuse before submit: the route 400s on any guiding image (prod
    // 2026-12-17 I4040iHmjF7GGCtS, coD-68XyyqO2w5Z9) and spends nothing.
    logger.info(OperationalOutcome.REFERENCE_IMAGE_OUT_OF_LIMITS, {
      tool: "openrouter-video",
      providerModel,
      violation: "referenceImagesUnsupported",
      refusedImageReferences: routedFrames.refusedImageReferences,
    });
    return fail({
      message: t("post.errors.referenceImagesUnsupported", {
        model: modelName ?? providerModel,
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      expected: true,
    });
  }
  for (const frame of routedFrames.frames) {
    const isBookend =
      frame.role === "first" ||
      (frame.role === "last" && supportedFrameImages?.includes("last_frame"));
    const url = isBookend
      ? await prepareInlineFrameImage(
          frame.url,
          logger,
          "[OpenRouter Video] Frame conversion to PNG failed",
        )
      : frame.url;
    if (frame.role === "first") {
      frameImageParts.push({
        type: "image_url",
        frame_type: "first_frame",
        image_url: { url },
      });
    } else if (frame.role === "last") {
      if (supportedFrameImages?.includes("last_frame")) {
        frameImageParts.push({
          type: "image_url",
          frame_type: "last_frame",
          image_url: { url },
        });
      }
    } else {
      const kind = detectMediaKind(url);
      if (kind === "video_url") {
        inputReferenceParts.push({ type: "video_url", video_url: { url } });
      } else if (kind === "audio_url") {
        inputReferenceParts.push({ type: "audio_url", audio_url: { url } });
      } else {
        inputReferenceParts.push({ type: "image_url", image_url: { url } });
      }
    }
  }
  if (frameImageParts.length > 0) {
    body.frame_images = frameImageParts;
  }
  if (inputReferenceParts.length > 0) {
    body.input_references = inputReferenceParts;
  }
  if (generateAudio) {
    body.generate_audio = true;
  }
  const signedReferences = inputReferenceParts.flatMap((part) => {
    const url =
      part.type === "video_url"
        ? part.video_url.url
        : part.type === "audio_url"
          ? part.audio_url.url
          : part.image_url.url;
    const query = url.startsWith("https://")
      ? URL.parse(url)?.searchParams
      : null;
    const signature =
      query && hasWellFormedSignedFileParams(query)
        ? query.get(SIGNED_FILE_SIG_PARAM)
        : null;
    return signature ? [signature] : [];
  });
  const redactReferenceSignatures = (text: string): string =>
    signedReferences.reduce(
      (redacted, signature) => redacted.replaceAll(signature, "[redacted]"),
      text,
    );

  // Per-model passthrough parameters
  const allowed = allowedPassthroughParameters ?? [];
  if (negativePrompt) {
    if (allowed.includes("negative_prompt")) {
      body.negative_prompt = negativePrompt;
    } else if (allowed.includes("negativePrompt")) {
      body.negativePrompt = negativePrompt;
    }
  }

  const submittedSettings = {
    duration: body.duration ?? null,
    aspectRatio: body.aspect_ratio ?? null,
    resolution: body.resolution ?? null,
  };
  logger.debug("[OpenRouter Video] Submitting generation job", {
    model: providerModel,
    ...submittedSettings,
  });

  try {
    const submitRes = await sendMediaOrder(fetchImpl)(
      "https://openrouter.ai/api/v1/videos",
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      },
    );

    const submitText = await submitRes.text();
    const submitEvidence = {
      status: submitRes.status,
      providerJobId:
        extractHeaderRequestId(submitRes.headers, [
          "x-request-id",
          "x-generation-id",
          "cf-ray",
        ]) ?? null,
      providerModel,
      submittedSettings,
      frameCount: frameImageParts.length,
      referenceCount: inputReferenceParts.length,
      providerStepEvidence: {
        responseBytes: Buffer.byteLength(submitText),
        contentType:
          submitRes.headers.get("content-type")?.split(";")[0] ?? null,
      },
    };
    let submitData: OpenRouterVideoSubmitResponse;
    try {
      submitData = openRouterVideoSubmitResponseSchema.parse(
        JSON.parse(submitText),
      );
    } catch {
      logger.error("[OpenRouter Video] Submit failed", {
        ...submitEvidence,
        responseKind: "non-json",
        failureKind: classifyImageProviderError(`HTTP ${submitRes.status}`),
      });
      return fail({
        message: t("post.errors.nonJsonResponse", {
          status: String(submitRes.status),
          body: redactReferenceSignatures(submitText).slice(0, 200),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    if (!submitRes.ok || submitData.error) {
      const errorMessage = providerErrorMessage(submitData.error);
      const reason = errorMessage && redactReferenceSignatures(errorMessage);
      if (submitRes.status === 404 && requiresLinkedKey(submitData.error)) {
        if (openRouterAccount === accountKey) {
          missingLinkedKey.set(
            providerModel,
            Date.now() + LINKED_KEY_RECHECK_MS,
          );
        }
        logger.error(
          "[OpenRouter Video] Model requires a linked provider key",
          {
            providerModel,
            status: submitRes.status,
            reason: "byok-only-missing-provider-key",
            retryAfterMs: LINKED_KEY_RECHECK_MS,
          },
        );
        return unavailableModel();
      }
      const policySubject =
        /\binput (text|image) ['"]content\[\d+\]['"] may contain (?:sensitive information|(?:a )?real person)\b/i
          .exec(reason ?? "")?.[1]
          ?.toLowerCase();
      const providerErrorCode =
        submitData.error && typeof submitData.error === "object"
          ? submitData.error.code
          : undefined;
      if (
        submitRes.status === 400 &&
        providerErrorCode === 400 &&
        policySubject &&
        !submitData.id &&
        !submitData.generation_id &&
        !submitData.unsigned_urls?.length &&
        (submitData.usage?.cost ?? 0) === 0
      ) {
        return success<OpenRouterVideoPolicyRefusal>({
          policyRefused: true,
          stage: "submit",
          providerJobId: null,
          providerRequestId: submitEvidence.providerJobId,
          httpStatus: submitRes.status,
          policySubject,
        });
      }
      logger.error("[OpenRouter Video] Submit failed", {
        ...submitEvidence,
        responseKind: "json",
        error: policySubject
          ? `Provider refused ${policySubject} input`
          : undefined,
        providerStepEvidence: {
          ...submitEvidence.providerStepEvidence,
          hasProviderMessage: Boolean(reason?.trim()),
          // The provider's wording up to its first quote, colon or period,
          // never the quoted input (prod 2026-12-15 yp-RYuHEWjI4OJdJ: a
          // grok-imagine 400 logged no reason at all).
          providerReasonPrefix: providerReasonPrefix(reason),
          reportedPolicySubject: policySubject ?? null,
          providerErrorCode:
            typeof providerErrorCode === "number" &&
            Number.isInteger(providerErrorCode) &&
            providerErrorCode >= 100 &&
            providerErrorCode <= 599
              ? providerErrorCode
              : null,
        },
        // Refusal vs outage vs bad input, the same split the user message
        // gets in the repository (a 400 for an unloadable reference link is
        // explained there by the reference probe).
        failureKind: classifyImageProviderError(
          `${reason ?? submitText.slice(0, 200)} (HTTP ${submitRes.status})`,
        ),
      });
      return fail({
        message: reason
          ? t("post.errors.providerError", { error: reason })
          : t("post.errors.providerHttpError", {
              status: String(submitRes.status),
              body: redactReferenceSignatures(submitText).slice(0, 200),
            }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const jobId = submitData.id;
    const submittedJobId =
      normalizeProviderJobId(submitData.generation_id ?? jobId) ??
      extractHeaderRequestId(submitRes.headers, [
        "x-generation-id",
        "x-request-id",
      ]);
    if (submittedJobId) {
      await onProviderJobId?.(submittedJobId);
    }
    const pollUrl = `https://openrouter.ai/api/v1/videos/${jobId}`;

    logger.debug("[OpenRouter Video] Job submitted, polling", { jobId });

    // Fixture replay: pollDelay collapses to 10ms only when the PREVIOUS provider
    // response was a fixture replay (marked via x-vibe-fixture-replay). Seed it
    // with the submit response and advance it each poll, so a recorded run replays
    // instantly instead of sleeping the full real interval every attempt.
    let lastResponse: Response = submitRes;
    let lastJobStatus: string | null = null;
    let nonJsonPolls = 0;
    const jobPoll = new MediaJobPoll(POLL_INTERVAL_MS);
    while (jobPoll.open) {
      await jobPoll.wait(lastResponse);
      const attempt = jobPoll.polls - 1;

      const statusRes = await fetchImpl(pollUrl, { method: "GET", headers });
      lastResponse = statusRes;
      const statusText = await statusRes.text();
      if (!statusRes.ok && !isRetryablePollStatus(statusRes.status)) {
        // Unknown job, auth or request error: the job will not finish.
        logger.error("[OpenRouter Video] Poll failed", {
          status: statusRes.status,
          providerJobId: submittedJobId ?? null,
          jobId,
          providerModel,
          pollAttempts: jobPoll.polls,
          elapsedMs: jobPoll.elapsedMs,
        });
        return fail({
          message: t("post.errors.providerHttpError", {
            status: String(statusRes.status),
            body: redactReferenceSignatures(statusText).slice(0, 200),
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      let statusData: OpenRouterVideoStatusResponse;
      try {
        statusData = openRouterVideoStatusResponseSchema.parse(
          JSON.parse(statusText),
        );
      } catch {
        nonJsonPolls++;
        logger.warn("[OpenRouter Video] Non-JSON poll response, retrying", {
          attempt,
        });
        continue;
      }
      recordMediaProviderAnswer(statusRes, statusData.status);
      lastJobStatus = statusData.status;

      logger.debug("[OpenRouter Video] Poll status", {
        attempt,
        status: statusData.status,
      });

      if (statusData.status === "completed") {
        const videoUrl = statusData.unsigned_urls?.[0];
        if (!videoUrl) {
          return fail({
            message: t("post.errors.noVideoUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        const finalJobId =
          normalizeProviderJobId(statusData.generation_id ?? statusData.id) ??
          submittedJobId;
        const upstreamCostUsd = await resolveOpenRouterUsageCost({
          reportedCostUsd: statusData.usage?.cost,
          response: statusRes,
          generationId: finalJobId,
          apiKey: accountKey,
          fetchImpl,
          logger,
          providerModel,
        });
        if (finalJobId && finalJobId !== submittedJobId) {
          await onProviderJobId?.(finalJobId);
        }
        logger.debug("[OpenRouter Video] Generation complete", {
          videoUrl,
          providerJobId: finalJobId ?? null,
        });
        // The completed video URL is an OpenRouter /videos/<id>/content endpoint
        // that STILL requires the Bearer auth header — a bare GET returns 401 and
        // the "video" downloaded for storage is a tiny error JSON (broken .mp4).
        // Hand the caller the headers it must use to fetch the bytes.
        return success({
          videoUrl,
          upstreamCostUsd,
          providerJobId: finalJobId,
          downloadHeaders: {
            Authorization: headers.Authorization,
          },
        });
      }

      if (
        statusData.status === "failed" ||
        statusData.status === "cancelled" ||
        statusData.status === "expired"
      ) {
        const errorMessage = providerErrorMessage(statusData.error);
        const reason = errorMessage && redactReferenceSignatures(errorMessage);
        const providerJobId =
          normalizeProviderJobId(statusData.generation_id) ??
          submittedJobId ??
          null;
        const pollRequestId =
          extractHeaderRequestId(statusRes.headers, [
            "x-request-id",
            "cf-ray",
          ]) ?? null;
        const terminalReceipt = {
          providerModel,
          providerJobId,
          pollRequestId,
          pollHttpStatus: statusRes.status,
          submitHttpStatus: submitRes.status,
          status: statusData.status,
          pollAttempts: jobPoll.polls,
          elapsedMs: jobPoll.elapsedMs,
        };
        // Veo names its Responsible AI policy. Grok Imagine can omit the bill
        // from the failed poll even when /generation records the charge.
        const wanInputRefusal =
          providerModel.startsWith("alibaba/wan-") &&
          (/\brejected\b.{0,30}\(input\)\s+the flagged content is\b/i.test(
            reason ?? "",
          ) ||
            /\bgreen\s+net\s+check\s+rejected\b/i.test(reason ?? ""));
        // MiniMax Hailuo labels blocked output with its own status in the
        // failed job message (prod 2026-12-25). Keep the refusal classified
        // without exposing the upstream diagnostic to the caller.
        const hailuoOutputRefusal =
          providerModel.startsWith("minimax/hailuo-") &&
          /\boutput\s+new_sensitive\s*\(1027\)/i.test(reason ?? "");
        // The bare code xAI's failed job answers with instead of a sentence
        // (prod 2027-01-02, grok-imagine-video-1.5-lite).
        const policyCodeRefusal =
          reason?.trim().toUpperCase() === "CONTENT_POLICY_VIOLATION";
        const moderationRefusal =
          policyCodeRefusal ||
          wanInputRefusal ||
          hailuoOutputRefusal ||
          (reason !== undefined &&
            ((providerModel.startsWith("google/veo-") &&
              /\bresponsible ai\b/i.test(reason) &&
              /\bviolat(?:e[ds]?|ion|ing)\b/i.test(reason)) ||
              /\b(?:rejected|blocked) by (?:the )?content moderation\b/i.test(
                reason,
              )));
        if (
          statusData.status === "failed" &&
          statusRes.ok &&
          moderationRefusal &&
          !statusData.unsigned_urls?.length
        ) {
          if (wanInputRefusal || hailuoOutputRefusal || policyCodeRefusal) {
            const receipt = {
              ...terminalReceipt,
              failureKind: ImageProviderFailureKind.CONTENT_POLICY,
              ...((wanInputRefusal || hailuoOutputRefusal) && {
                policySubject: wanInputRefusal ? "input" : "output",
              }),
            };
            logger.error("[OpenRouter Video] Job terminal failure", {
              ...receipt,
              occurrenceEvidence: receipt,
            });
          }
          // Hailuo's failed job path did not debit the wallet. OpenRouter's
          // attempt tracker still keeps any upstream charge on the job.
          let upstreamCostUsd = hailuoOutputRefusal
            ? undefined
            : statusData.usage?.cost;
          if (
            !upstreamCostUsd &&
            providerJobId &&
            mediaRefusalProvider({
              apiProvider: ApiProvider.OPENROUTER,
              providerModel,
            })
          ) {
            // The caller is charged from this receipt, so it is worth the wait.
            const cost = await reconcileCutOffStepCost({
              apiProvider: ApiProvider.OPENROUTER,
              generationId: providerJobId,
              fetchImpl,
              production: true,
              apiKey: accountKey,
              delaysMs: MEDIA_RECEIPT_DELAYS_MS,
              sleep: (delay) => pollDelay(delay, statusRes),
            });
            if (cost.kind === "reconciled") {
              upstreamCostUsd = cost.costUsd;
            } else {
              logger.error(
                "[OpenRouter Video] Refusal cost could not be verified",
                {
                  providerModel,
                  providerJobId,
                  reason: cost.reason,
                  lastFailure: cost.lastFailure,
                  attempts: cost.attempts,
                  elapsedMs: cost.elapsedMs,
                  responseStatuses: cost.responseStatuses,
                },
              );
            }
          }
          if (providerJobId && providerJobId !== submittedJobId) {
            await onProviderJobId?.(providerJobId);
          }
          return success<OpenRouterVideoPolicyRefusal>({
            policyRefused: true,
            stage: "poll",
            providerJobId,
            providerRequestId: pollRequestId,
            httpStatus: statusRes.status,
            ...(hailuoOutputRefusal && { policySubject: "output" }),
            ...(upstreamCostUsd !== undefined && { upstreamCostUsd }),
          });
        }
        const referenceDownloadBlocked =
          reason !== undefined &&
          /\bfailed\s+to\s+download\b.{0,25}\bimage\b/i.test(reason) &&
          /\bhttp\s+status\D{0,12}403\b/i.test(reason);
        const loggedReason = referenceDownloadBlocked
          ? "Image download blocked by the reference host (HTTP 403)"
          : reason;
        const submittedImageUrls = [...frameImageParts, ...inputReferenceParts]
          .filter((part) => part.type === "image_url")
          .map((part) => part.image_url.url);
        const remoteImages = submittedImageUrls.filter((url) =>
          /^https?:\/\//i.test(url),
        );
        const receipt = {
          ...terminalReceipt,
          referenceDownloadStatus: referenceDownloadBlocked ? 403 : null,
          failureKind: referenceDownloadBlocked
            ? "reference-download-blocked"
            : classifyImageProviderError(reason ?? statusData.status),
        };
        logger.error("[OpenRouter Video] Job terminal failure", {
          ...receipt,
          error: loggedReason,
          providerErrorCode:
            statusData.error && typeof statusData.error === "object"
              ? (statusData.error.code ?? null)
              : null,
          hasProviderError:
            statusData.error !== undefined && statusData.error !== null,
          hasProviderMessage: Boolean(reason?.trim()),
          submittedSettings,
          submittedMedia: {
            frameCount: frameReferences?.length ?? 0,
            inputReferenceCount: inputReferenceParts.length,
            remoteImageCount: remoteImages.length,
            inlineImageCount: submittedImageUrls.filter((url) =>
              url.startsWith("data:"),
            ).length,
            hasNegativePrompt: Boolean(negativePrompt),
            generateAudio: generateAudio ?? null,
          },
          terminalUsage: {
            costReported: typeof statusData.usage?.cost === "number",
            outputUrlCount: statusData.unsigned_urls?.length ?? 0,
          },
          jobId,
          occurrenceEvidence: receipt,
        });
        const blockedImage =
          submittedImageUrls.length === 1 && remoteImages[0]
            ? URL.parse(remoteImages[0])
            : null;
        if (referenceDownloadBlocked && blockedImage) {
          return fail({
            message: t("post.errors.referenceUnreachable", {
              host: blockedImage.hostname,
              status: "403",
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        return fail({
          message: loggedReason
            ? t("post.errors.providerError", { error: loggedReason })
            : t("post.errors.jobFailedStatus", { status: statusData.status }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
    }

    // The user sees "timed out, not charged"; without this row the server
    // kept no trace of which job, how long or in which state it stopped.
    logger.error(
      "[OpenRouter Video] Job still running at the media-job safety bound",
      {
        providerJobId: submittedJobId ?? null,
        jobId,
        providerModel,
        lastJobStatus,
        lastPollHttpStatus: lastResponse.status,
        pollAttempts: jobPoll.polls,
        nonJsonPolls,
        elapsedMs: jobPoll.elapsedMs,
        lastPollResponseDate: readProviderResponseDate(lastResponse.headers),
      },
    );
    return withPendingVideoJob(
      fail({
        message: t("post.errors.requestTimedOut"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      jobId,
    );
  } catch (error) {
    const errorMessage = redactReferenceSignatures(parseError(error).message);
    logger.error("[OpenRouter Video] Request failed", {
      error: errorMessage,
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.providerError", { error: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
