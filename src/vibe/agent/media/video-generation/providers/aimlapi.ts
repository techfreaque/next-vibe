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
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  PROVIDER_FAMILY_REPROBE_MS,
  recordProviderFamilyHold,
} from "../../../ai-stream/providers/routing/route-stall-breaker";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { aimlapiEndUserBlocks } from "../../image-generation/providers/aimlapi-end-user-block";
import { parseAimlApiFamilyRestriction } from "../../shared/aimlapi-family-restriction";
import {
  aimlapiGuard,
  parseAimlapiEndUserBlockUntil,
} from "../../shared/aimlapi-guard";
import { MediaJobPoll } from "../../shared/media-job-poll";
import {
  MediaRequestTrace,
  recordMediaProviderAnswer,
} from "../../shared/media-request-trace";
import type { MediaProviderAttempt } from "../../shared/media-tool-timing";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "../../shared/provider-job-id";
import { scopedTranslation, type VideoGenerationT } from "../i18n";
import { withPendingVideoJob } from "./pending-job";

/**
 * AI/ML API (aimlapi.com) video generation: async submit + status polling.
 *
 * POST /v2/video/generations       -> { id, status: "queued" }
 * GET  /v2/video/generations?generation_id=<id>
 *   -> { status: "queued" | "generating" } while running, then
 *      { status: "completed", video: { url } | [{ url }], meta.usage.usd_spent }
 *      or { status: "error", error: { name, message } }.
 *
 * `meta.usage.usd_spent` is the real charge (it matched the balance delta on
 * every trial job, scratchpad/providers/trials-1206), so it is handed to the
 * repository as the upstream cost. A failed job is not charged.
 *
 * BytePlus filters the OUTPUT of Seedance: "The request failed because the
 * output video may be related to copyright restrictions" is its refusal (not
 * charged, trial 2026-12-06). It is reported as a content policy rejection so
 * the shared classifier answers with the refusal message, never as an outage.
 *
 * Google Veo / Gemini Omni (docs-json per model): `aspect_ratio`, a first
 * frame in `image_url`, a last frame in `last_image_url` (data URIs accepted).
 * Veo text routes use uppercase resolutions. The Veo 3.1 frame routes
 * accept "720p"/"1080p", and Omni uses "720p"/"4k". Omni also
 * takes guiding references in `image_urls`; Veo animates the first one.
 */

const AIMLAPI_VIDEO_URL = "https://api.aimlapi.com/v2/video/generations";
export const AIMLAPI_VIDEO_ACCOUNT_POLICY = "aimlapi-video-account-policy";

// Real interval always; pollDelay() collapses to 10ms on REPLAY.
// Trial 2026-12-06: median 155 s, 494 s under load for a 5 s 480p clip.
const POLL_INTERVAL_MS = 10_000;

const RUNNING_STATUSES: ReadonlySet<string> = new Set([
  "queued",
  "generating",
  "processing",
  "waiting",
  "active",
]);

export function isAimlapiVideoRunning(status: string | undefined): boolean {
  return status !== undefined && RUNNING_STATUSES.has(status);
}

const COPYRIGHT_REFUSAL = /copyright restriction/i;
const RESPONSIBLE_AI_POLICY = /\bresponsible ai\b/i;
const POLICY_VIOLATION = /\bviolat(?:e[ds]?|ion|ing)\b/i;
const VEO_PROMPT_REFUSAL =
  /^the prompt (?:could not|couldn['’]t) be submitted\b/i;

interface AimlapiVideoBody {
  model: string;
  prompt: string;
  safety_identifier: string;
  duration: number;
  resolution?: string;
  generate_audio?: boolean;
  aspect_ratio?: string;
  image_url?: string;
  last_image_url?: string;
  image_urls?: string[];
}

/** A frame the caller attached; role undefined = guiding reference. */
interface AimlapiVideoFrame {
  url: string;
  role?: "first" | "last" | "reference";
}

const isGoogleVeo = (providerModel: string): boolean =>
  providerModel.startsWith("google/veo-");
/** Takes a first frame in `image_url`; its size sets the clip's shape. */
const isSeedanceUncensored = (providerModel: string): boolean =>
  providerModel === "aimlapi/seedance-2.5-uncensored";
const isGeminiOmni = (providerModel: string): boolean =>
  providerModel.startsWith("google/gemini-omni-");

function veo31FrameModel(
  providerModel: string,
  hasLastFrame: boolean,
): string | undefined {
  if (
    providerModel !== "google/veo-3.1-t2v" &&
    providerModel !== "google/veo-3.1-t2v-fast"
  ) {
    return undefined;
  }
  const mode = hasLastFrame ? "first-last-image-to-video" : "i2v";
  const suffix = providerModel.endsWith("-fast") ? "-fast" : "";
  return `google/veo-3.1-${mode}${suffix}`;
}

/** The resolution spelling each model family expects (see header). */
export function aimlapiVideoResolution(
  providerModel: string,
  resolution: string,
): string {
  if (isGoogleVeo(providerModel)) {
    return resolution.toUpperCase();
  }
  if (isGeminiOmni(providerModel)) {
    return resolution.toLowerCase();
  }
  return resolution;
}

/** Aspect ratio + frame fields per model family; {} for text-only routes. */
export function aimlapiVideoMediaFields(
  providerModel: string,
  aspectRatio: string | undefined,
  frames: readonly AimlapiVideoFrame[] | undefined,
): Pick<
  AimlapiVideoBody,
  "aspect_ratio" | "image_url" | "last_image_url" | "image_urls"
> {
  const veo = isGoogleVeo(providerModel);
  const omni = isGeminiOmni(providerModel);
  if (isSeedanceUncensored(providerModel)) {
    // Single-image route: an unlabelled picture is the one to animate.
    const start =
      frames?.find((frame) => frame.role === "first") ??
      frames?.find((frame) => frame.role !== "last");
    return start ? { image_url: start.url } : {};
  }
  if (!veo && !omni) {
    return {};
  }
  const first = frames?.find((frame) => frame.role === "first")?.url;
  const last = frames?.find((frame) => frame.role === "last")?.url;
  const references = (frames ?? [])
    .filter((frame) => frame.role !== "first" && frame.role !== "last")
    .map((frame) => frame.url);
  const fields: Pick<
    AimlapiVideoBody,
    "aspect_ratio" | "image_url" | "last_image_url" | "image_urls"
  > = {};
  if (aspectRatio) {
    fields.aspect_ratio = aspectRatio;
  }
  // Veo has no guiding references on this route: the first one is animated,
  // as on every other single-image route.
  const firstFrame = first ?? (veo ? references[0] : undefined);
  if (firstFrame) {
    fields.image_url = firstFrame;
  }
  if (last) {
    fields.last_image_url = last;
  }
  if (omni && references.length > 0) {
    fields.image_urls = references.slice(0, 6);
  }
  return fields;
}

interface AimlapiVideoFile {
  url?: string | null;
}

const aimlapiVideoRejectedField = z.enum([
  "model",
  "prompt",
  "safety_identifier",
  "duration",
  "resolution",
  "generate_audio",
  "aspect_ratio",
  "image_url",
  "last_image_url",
  "image_urls",
]);

interface AimlapiVideoResponse {
  id?: string;
  status?: string;
  video?: AimlapiVideoFile | AimlapiVideoFile[] | null;
  error?:
    | {
        name?: string;
        message?: string;
        param?: z.infer<typeof aimlapiVideoRejectedField>;
      }
    | string
    | null;
  message?: string | string[];
  meta?: {
    usage?: { usd_spent?: number | null; credits_used?: number | null } | null;
  } | null;
}

/** The provider's own error text, in its words (stays English for the classifier). */
function aimlapiErrorText(
  body: AimlapiVideoResponse | null,
  rawText: string,
): string {
  if (body) {
    if (typeof body.error === "string" && body.error) {
      return body.error;
    }
    if (body.error && typeof body.error === "object" && body.error.message) {
      return body.error.message;
    }
    if (Array.isArray(body.message) && body.message.length > 0) {
      return body.message.join("; ");
    }
    if (typeof body.message === "string" && body.message) {
      return body.message;
    }
  }
  return rawText.slice(0, 300);
}

const aimlapiVideoFileSchema: z.ZodType<AimlapiVideoFile> = z.object({
  url: z.string().nullable().optional(),
});

const aimlapiVideoResponseSchema: z.ZodType<AimlapiVideoResponse> = z.object({
  id: z.string().optional(),
  status: z.string().optional(),
  video: z
    .union([aimlapiVideoFileSchema, z.array(aimlapiVideoFileSchema)])
    .nullable()
    .optional(),
  error: z
    .union([
      z.object({
        name: z.string().optional(),
        message: z.string().optional(),
        param: aimlapiVideoRejectedField.optional().catch(undefined),
      }),
      z.string(),
    ])
    .nullable()
    .optional(),
  message: z.union([z.string(), z.array(z.string())]).optional(),
  meta: z
    .object({
      usage: z
        .object({
          usd_spent: z.number().nullable().optional(),
          credits_used: z.number().nullable().optional(),
        })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
});

export function parseAimlapiVideoResponse(
  text: string,
): AimlapiVideoResponse | null {
  try {
    const parsed = aimlapiVideoResponseSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** A provider-side failure, classified as refusal or provider error. */
/** The provider's content policy refused the request (not a job failure). */
function isAimlapiPolicyRefusal(
  detail: string,
  providerModel: string,
): boolean {
  return (
    COPYRIGHT_REFUSAL.test(detail) ||
    (isGoogleVeo(providerModel) &&
      (VEO_PROMPT_REFUSAL.test(detail.trim()) ||
        (RESPONSIBLE_AI_POLICY.test(detail) && POLICY_VIOLATION.test(detail))))
  );
}

function aimlapiFailure(
  detail: string,
  t: VideoGenerationT,
  providerModel: string,
  status?: number,
): ResponseType<never> {
  const withStatus =
    status === undefined ? detail : `${detail} (HTTP ${String(status)})`;
  if (isAimlapiPolicyRefusal(detail, providerModel)) {
    return fail({
      message: t("post.errors.providerError", {
        // eslint-disable-next-line i18next/no-literal-string
        error: `content policy rejection: ${withStatus}`,
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  return fail({
    message: t("post.errors.providerError", { error: withStatus }),
    errorType:
      status !== undefined && status >= 400 && status < 500 && status !== 429
        ? ErrorResponseTypes.BAD_REQUEST
        : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}

export function aimlapiVideoUrl(
  body: AimlapiVideoResponse,
): string | undefined {
  const file = Array.isArray(body.video) ? body.video[0] : body.video;
  const url = file?.url;
  return typeof url === "string" && url.length > 0 ? url : undefined;
}

function usdSpentOf(body: AimlapiVideoResponse): number | undefined {
  const spent = body.meta?.usage?.usd_spent;
  return typeof spent === "number" && Number.isFinite(spent) && spent >= 0
    ? spent
    : undefined;
}

/** Frame formats Google's Veo/Omni image-to-video accepts on this route. */
const AIMLAPI_FRAME_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
]);

/**
 * Re-encode an inline frame in another image format (WebP, AVIF, HEIC, GIF)
 * as PNG. Prod 2026-12-14 Mjg2vnyd0gQvZ43D: the job ended with "Unsupported
 * image format" after AI/ML API had accepted (and billed the queue for) the
 * submit. Remote URLs are left as they are; their type is named in the
 * failure evidence.
 */
export async function aimlapiFrameUrl(url: string): Promise<string> {
  const match = /^data:(image\/[\w.+-]+);base64,([\s\S]*)$/.exec(url);
  const mimeType = match?.[1]?.toLowerCase();
  const base64 = match?.[2];
  if (!mimeType || !base64 || AIMLAPI_FRAME_MIME_TYPES.has(mimeType)) {
    return url;
  }
  const { default: sharp } = await import("sharp");
  const png = await sharp(Buffer.from(base64, "base64"), {
    failOn: "none",
    animated: false,
  })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

/** Media type of a frame for failure evidence (never the URL itself). */
export function aimlapiFrameMediaType(url: string): string {
  const inline = /^data:([\w/.+-]+)[;,]/.exec(url)?.[1];
  if (inline) {
    return inline.toLowerCase();
  }
  const extension = URL.parse(url)?.pathname.match(/\.(\w{2,5})$/)?.[1];
  return extension ? `url:.${extension.toLowerCase()}` : "url";
}

export async function generateVideoWithAimlapi(params: {
  providerModel: string;
  prompt: string;
  safetyIdentifier: string;
  durationSeconds: number;
  resolution?: string;
  generateAudio?: boolean;
  aspectRatio?: string;
  /** Resolved frames (data URIs for own files); Google families only. */
  frameReferences?: readonly AimlapiVideoFrame[];
  onProviderJobId?: (
    providerJobId: string,
    jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]>,
  ) => void | Promise<void>;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  ResponseType<{
    videoUrl: string;
    upstreamCostUsd?: number;
    providerJobId?: string;
    jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]>;
  }>
> {
  const {
    providerModel,
    prompt,
    safetyIdentifier,
    durationSeconds,
    resolution,
    generateAudio,
    aspectRatio,
    frameReferences,
    onProviderJobId,
    logger,
    locale,
    fetchImpl: providerFetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  if (!agentEnv.AIMLAPI_API_KEY) {
    return fail({
      message: t("post.errors.notConfigured", {
        label: "AI/ML API",
        envKey: "AIMLAPI_API_KEY",
        url: "https://aimlapi.com/app/keys",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  const blockedUntil = await aimlapiEndUserBlocks.blockedUntil(
    safetyIdentifier,
    Date.now(),
  );
  if (blockedUntil !== undefined) {
    logger.info(OperationalOutcome.AIMLAPI_VIDEO_POLICY_REFUSED, {
      model: providerModel,
      refusalKind: "endUserBlocked",
      blockedUntil: new Date(blockedUntil).toISOString(),
    });
    return fail({
      message: t("post.errors.providerPolicyRefused"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
      expected: true,
    });
  }

  const cooldownUntil = await aimlapiGuard.policyCooldownUntil(
    safetyIdentifier,
    providerModel,
  );
  if (cooldownUntil !== undefined) {
    logger.info(OperationalOutcome.AIMLAPI_POLICY_COOLDOWN_REFUSED, {
      surface: "video",
      model: providerModel,
      cooldownUntil: new Date(cooldownUntil).toISOString(),
    });
    return fail({
      message: t("post.errors.providerPolicyRefused"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
      expected: true,
    });
  }

  const burst = await aimlapiGuard.consumeBurstLimit(safetyIdentifier, "media");
  if (!burst.allowed) {
    logger.info(OperationalOutcome.AIMLAPI_BURST_RATE_LIMITED, {
      surface: "video",
      model: providerModel,
      retryAfterSeconds: burst.retryAfterSeconds,
    });
    return fail({
      message: t("post.errors.providerOutage", {
        error: `HTTP 429 (${String(burst.retryAfterSeconds)}s)`,
      }),
      errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
      expected: true,
    });
  }

  const headers = {
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${agentEnv.AIMLAPI_API_KEY}`,
    "Content-Type": "application/json",
  };

  const frames = frameReferences
    ? await Promise.all(
        frameReferences.map(async (frame) => ({
          ...frame,
          url: await aimlapiFrameUrl(frame.url),
        })),
      )
    : undefined;
  const frameMediaTypes = frameReferences?.map((frame) =>
    aimlapiFrameMediaType(frame.url),
  );
  const mediaFields = aimlapiVideoMediaFields(
    providerModel,
    aspectRatio,
    frames,
  );
  const frameModel =
    mediaFields.image_url || mediaFields.last_image_url
      ? veo31FrameModel(providerModel, Boolean(mediaFields.last_image_url))
      : undefined;
  if (frameModel && !mediaFields.image_url) {
    return fail({
      message: t("post.errors.inputMediaRequired"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  if (frameModel && resolution && !/^(720p|1080p)$/i.test(resolution)) {
    return fail({
      message: t("post.errors.unsupportedResolution", {
        model: providerModel,
        resolution,
        supported: "720p, 1080p",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  const body: AimlapiVideoBody = {
    model: frameModel ?? providerModel,
    prompt,
    safety_identifier: safetyIdentifier,
    duration: durationSeconds,
    ...mediaFields,
  };
  // Omni has no audio switch (its audio is always on and not billed apart).
  if (!isGeminiOmni(providerModel)) {
    // Their docs: audio is what most often trips the BytePlus copyright
    // filter, and every Seedance price was measured with audio off.
    body.generate_audio = generateAudio ?? false;
  }
  if (resolution) {
    body.resolution = frameModel
      ? resolution.toLowerCase()
      : aimlapiVideoResolution(providerModel, resolution);
  }

  logger.debug("[AIMLAPI Video] Submitting generation job", {
    model: body.model,
    duration: durationSeconds,
    resolution: body.resolution ?? null,
    aspectRatio: body.aspect_ratio ?? null,
    frameCount: frameReferences?.length ?? 0,
  });

  const jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]> = {
    submitMs: 0,
    pollDelayMs: 0,
    pollRequestMs: 0,
    pollCount: 0,
    failedPollCount: 0,
    initialEtaSeconds: null,
    providerGenerationTime: null,
  };

  try {
    const submitStartedAt = performance.now();
    const submitRes = await fetchImpl(AIMLAPI_VIDEO_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const submitText = await submitRes.text();
    jobTiming.submitMs = Math.round(performance.now() - submitStartedAt);
    const submitData = parseAimlapiVideoResponse(submitText);
    if (!submitRes.ok) {
      const detail = aimlapiErrorText(submitData, submitText);
      const endUserBlockUntil =
        parseAimlapiEndUserBlockUntil(submitRes.status, submitText) ??
        parseAimlapiEndUserBlockUntil(submitRes.status, detail);
      if (endUserBlockUntil !== undefined) {
        await aimlapiEndUserBlocks.record(
          safetyIdentifier,
          endUserBlockUntil,
          Date.now(),
        );
        logger.error("[AIMLAPI Video] Provider blocked the end user", {
          status: submitRes.status,
          model: body.model,
          refusalKind: "endUserBlocked",
          blockedUntil: new Date(endUserBlockUntil).toISOString(),
        });
        return fail({
          message: t("post.errors.providerPolicyRefused"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
          expected: true,
        });
      }
      const familyRestriction =
        parseAimlApiFamilyRestriction(submitRes.status, submitText) ??
        parseAimlApiFamilyRestriction(submitRes.status, detail);
      const accountRestricted = familyRestriction !== null;
      // Rejected submissions have no job ID. Retain the gateway receipt so
      // the supplier can locate their access or policy decision.
      const providerRequestId = extractHeaderRequestId(submitRes.headers, [
        "x-request-id",
        "request-id",
      ])?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
      const edgeRequestId = submitRes.headers
        .get("cf-ray")
        ?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
      // The logger reserves requestId for the app's inbound request.
      const occurrenceEvidence = {
        model: body.model,
        status: submitRes.status,
        providerRequestId,
        edgeRequestId,
      };
      if (accountRestricted) {
        const { hold, opened } = recordProviderFamilyHold(
          ApiProvider.AIMLAPI,
          providerModel,
          {
            until: Date.now() + PROVIDER_FAMILY_REPROBE_MS,
            familyLabel: familyRestriction.familyLabel,
            modelOnly: true,
            refusal: {
              status: submitRes.status,
              statusText: submitRes.statusText,
              body: submitText,
              contentType: submitRes.headers.get("content-type"),
            },
          },
        );
        const evidence = {
          status: submitRes.status,
          model: body.model,
          family: hold.family,
          familyLabel: hold.familyLabel,
          heldProviderModel: hold.providerModel,
          heldUntil: new Date(hold.until).toISOString(),
          occurrenceEvidence:
            providerRequestId || edgeRequestId ? occurrenceEvidence : undefined,
        };
        if (opened) {
          logger.error(
            "[AIMLAPI Video] Provider restricted video requests for the account",
            evidence,
          );
        } else {
          logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
            source: "provider-response",
            holdReason: "model-family-restricted",
            ...evidence,
          });
        }
        const refusal = withRouteFailureSource(
          fail({
            message: t("post.errors.providerAccountUnavailable"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "handler-result",
          AIMLAPI_VIDEO_ACCOUNT_POLICY,
          { model: body.model, status: submitRes.status },
        );
        markHttpRefusalReported(refusal);
        return refusal;
      }
      const policyRefusal = isAimlapiPolicyRefusal(detail, body.model);
      if (policyRefusal) {
        await aimlapiGuard.recordPolicyRefusal(safetyIdentifier, body.model);
      }
      const rejectedField =
        typeof submitData?.error === "object"
          ? (submitData.error?.param ?? null)
          : null;
      logger.error("[AIMLAPI Video] Submit failed", {
        status: submitRes.status,
        model: body.model,
        error: detail.slice(0, 300),
        resolution: resolution ?? null,
        duration: durationSeconds,
        occurrenceEvidence: {
          ...occurrenceEvidence,
          rejectedField,
          refusalKind: policyRefusal
            ? "content-policy"
            : rejectedField
              ? "request-field"
              : "unclassified",
        },
      });
      return aimlapiFailure(detail, t, body.model, submitRes.status);
    }
    if (!submitData) {
      return fail({
        message: t("post.errors.nonJsonResponse", {
          status: String(submitRes.status),
          body: submitText.slice(0, 200),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const providerJobId = normalizeProviderJobId(submitData.id);
    if (!providerJobId) {
      return fail({
        message: t("post.errors.providerHttpError", {
          status: String(submitRes.status),
          body: submitText.slice(0, 200),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    recordMediaProviderAnswer(submitRes, submitData.status);
    await onProviderJobId?.(providerJobId, jobTiming);

    logger.debug("[AIMLAPI Video] Job queued, polling", { providerJobId });

    let lastResponse: Response = submitRes;
    let lastJobStatus = submitData.status ?? null;
    const jobPoll = new MediaJobPoll(POLL_INTERVAL_MS);
    for (let attempt = 0; jobPoll.open; attempt++) {
      const delayStartedAt = performance.now();
      await jobPoll.wait(lastResponse);
      jobTiming.pollDelayMs += Math.round(performance.now() - delayStartedAt);

      jobTiming.pollCount += 1;
      const pollStartedAt = performance.now();
      const pollRes = await fetchImpl(
        `${AIMLAPI_VIDEO_URL}?generation_id=${encodeURIComponent(providerJobId)}`,
        { method: "GET", headers },
      );
      lastResponse = pollRes;
      jobTiming.lastPollRequestId = extractHeaderRequestId(pollRes.headers, [
        "x-request-id",
        "request-id",
        "cf-ray",
      ])?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
      const pollText = await pollRes.text();
      jobTiming.pollRequestMs += Math.round(performance.now() - pollStartedAt);
      const pollData = parseAimlapiVideoResponse(pollText);

      if (!pollRes.ok) {
        // Capacity or gateway hiccup mid-job: the job keeps running upstream.
        if (pollRes.status === 429 || pollRes.status >= 500) {
          jobTiming.failedPollCount += 1;
          logger.warn("[AIMLAPI Video] Busy while polling, retrying", {
            attempt,
            status: pollRes.status,
            providerJobId,
            pollRequestId: jobTiming.lastPollRequestId,
          });
          continue;
        }
        const detail = aimlapiErrorText(pollData, pollText);
        logger.error("[AIMLAPI Video] Poll failed", {
          status: pollRes.status,
          error: detail.slice(0, 300),
          providerJobId,
        });
        return aimlapiFailure(detail, t, body.model, pollRes.status);
      }
      if (!pollData) {
        jobTiming.failedPollCount += 1;
        logger.warn("[AIMLAPI Video] Non-JSON poll response, retrying", {
          attempt,
          providerJobId,
          pollRequestId: jobTiming.lastPollRequestId,
        });
        continue;
      }

      recordMediaProviderAnswer(pollRes, pollData.status);
      const status = pollData.status ?? "";
      lastJobStatus = pollData.status ?? null;
      if (status === "completed") {
        const videoUrl = aimlapiVideoUrl(pollData);
        if (!videoUrl) {
          logger.error("[AIMLAPI Video] Completed without a video URL", {
            providerJobId,
          });
          return fail({
            message: t("post.errors.noVideoUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        const upstreamCostUsd = usdSpentOf(pollData);
        logger.debug("[AIMLAPI Video] Generation complete", {
          providerJobId,
          upstreamCostUsd: upstreamCostUsd ?? null,
        });
        return success({ videoUrl, upstreamCostUsd, providerJobId, jobTiming });
      }
      if (isAimlapiVideoRunning(status)) {
        continue;
      }
      // "error" / "failed" / anything unknown is final.
      const detail = aimlapiErrorText(pollData, pollText);
      const jobEnd = {
        providerJobId,
        status,
        error: detail.slice(0, 300),
        model: body.model,
        // Original frame types (before PNG re-encoding) so a format refusal
        // explains itself.
        ...(frameMediaTypes?.length ? { frameMediaTypes } : {}),
      };
      if (isAimlapiPolicyRefusal(detail, body.model)) {
        await aimlapiGuard.recordPolicyRefusal(safetyIdentifier, body.model);
        // Google's verdict on the user's prompt or image, answered to the
        // user as a refusal, like the ModelsLab and OpenRouter video paths
        // (prod 2026-12-18 S5wO4Xd4Ixt9UHQA, s8uj_Cb9Lx5J3HCm).
        logger.info(OperationalOutcome.AIMLAPI_VIDEO_POLICY_REFUSED, jobEnd);
      } else {
        logger.warn("[AIMLAPI Video] Job ended without a video", jobEnd);
      }
      return aimlapiFailure(detail || status, t, body.model);
    }

    logger.error(
      "[AIMLAPI Video] Job still running at the media-job safety bound",
      {
        providerJobId,
        model: body.model,
        lastJobStatus,
        lastPollHttpStatus: lastResponse.status,
        pollAttempts: jobPoll.polls,
        jobTiming,
      },
    );
    return withPendingVideoJob(
      fail({
        message: t("post.errors.requestTimedOut"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      providerJobId,
    );
  } catch (error) {
    const errorMessage = parseError(error).message;
    logger.error("[AIMLAPI Video] Request failed", {
      error: errorMessage,
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.providerError", { error: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
