import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseJsonData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { FIXTURE_REPLAY_HEADER } from "../../../ai-stream/testing/fetch-cache";
import {
  getWalletProviderApiKeyEnvName,
  resolveWalletProviderApiKey,
} from "../../../env";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import {
  type MediaDownload,
  readDeliveredMedia,
} from "../../shared/delivered-media";
import { sendMediaOrder } from "../../shared/media-call-scope";
import { MediaJobPoll } from "../../shared/media-job-poll";
import {
  MediaRequestTrace,
  recordMediaProviderAnswer,
} from "../../shared/media-request-trace";
import type { MediaProviderAttempt } from "../../shared/media-tool-timing";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
  readProviderResponseDate,
} from "../../shared/provider-job-id";
import { scopedTranslation, type VideoGenerationT } from "../i18n";
import { withPendingVideoJob } from "./pending-job";

/**
 * Venice.ai video generation: async queue + retrieve polling.
 *
 * POST /video/queue  → { model, queue_id, download_url? }
 * POST /video/retrieve → JSON { status: "PROCESSING" } while running, then
 *   either the raw MP4 bytes (Content-Type video/*) or JSON
 *   { status: "COMPLETED" } for models that handed out a private
 *   `download_url` at queue time (fetched without auth, then revoked).
 *
 * The provider always hands the repository the finished BYTES: Venice's
 * result is never a stable URL (retrieve is a POST, download_url expires in
 * 24 h and is revoked here after download), so there is no provider URL that
 * could ever be stored or shown.
 *
 * Venice ships separate model ids per mode: the definition stores the
 * text-to-video id; a seed image switches to the matching image-to-video id.
 */

const VENICE_VIDEO_BASE_URL = "https://api.venice.ai/api/v1/video";
const T2V_MARKER = "text-to-video";
const I2V_MARKER = "image-to-video";
export const VENICE_VIDEO_POLICY_REFUSAL = "venice-video-content-policy";
export const VENICE_VIDEO_JOB_FAILED = "venice-video-job-failed";
export const VENICE_VIDEO_DOWNLOAD_FAILED = "venice-video-download-failed";

async function downloadPrivateVideo(
  url: string,
  fetchImpl: typeof fetch,
): Promise<
  | (Extract<MediaDownload, { delivered: true }> & { contentType: string })
  | Extract<MediaDownload, { delivered: false }>
  | { delivered: false; reason: "request" | "body"; status: number | null }
> {
  let status: number | null = null;
  try {
    const response = await fetchImpl(url, { method: "GET" });
    status = response.status;
    const download = await readDeliveredMedia(response);
    return download.delivered
      ? { ...download, contentType: response.headers.get("content-type") ?? "" }
      : download;
  } catch {
    return {
      delivered: false,
      reason: status === null ? "request" : "body",
      status,
    };
  }
}

/** Text-to-video needs an aspect ratio; every Venice t2v model lists 16:9. */
const VENICE_DEFAULT_ASPECT_RATIO = "16:9";

/**
 * Image-to-video ids whose queue REQUIRES an aspect ratio, and the value that
 * keeps the seed image's own framing. Source: `model_spec.constraints
 * .aspect_ratios` from GET /models?type=video (2026-12-18); a queue call
 * without one was rejected 400 "aspect_ratio Required" for wan-3-0,
 * happywan and flux-3-1 image-to-video. Older i2v ids list no ratios and
 * reject one.
 */
const VENICE_I2V_FRAME_ASPECT_RATIOS: readonly (readonly [string, string])[] = [
  ["wan-3-0-", "adaptive"],
  ["happywan-", "adaptive"],
  ["flux-3-1-", "auto"],
];

/**
 * Model id prefixes whose audio is fixed (`audio_configurable: false` in the
 * same constraints): Venice rejects ANY `audio` field there with 400 "This
 * model does not support audio configuration" (2026-12-18). Wan 2.2 Enhanced
 * has no sound; FLUX 3.1 always renders it.
 */
const VENICE_FIXED_AUDIO_PREFIXES: readonly string[] = [
  "wan-2-2-enhanced-",
  "flux-3-1-",
];

/** The aspect ratio an image-to-video id requires, if any. */
export function veniceFrameAspectRatio(model: string): string | undefined {
  return VENICE_I2V_FRAME_ASPECT_RATIOS.find(([prefix]) =>
    model.startsWith(prefix),
  )?.[1];
}

/** Whether the queue body may carry an `audio` field for this id. */
export function veniceAudioConfigurable(model: string): boolean {
  return !VENICE_FIXED_AUDIO_PREFIXES.some((prefix) =>
    model.startsWith(prefix),
  );
}

// Real interval always — pollDelay() collapses to 10ms on REPLAY.
// Venice P80 for a 5s 720p clip is 1-3 min; 5s × 120 = 10 min ceiling.
const POLL_INTERVAL_MS = 5000;

interface VeniceVideoQueueBody {
  model: string;
  prompt: string;
  duration: string;
  resolution?: string;
  aspect_ratio?: string;
  audio?: boolean;
  negative_prompt?: string;
  image_url?: string;
}

interface VeniceVideoQueueResponse {
  model?: string;
  queue_id?: string;
  download_url?: string;
}

interface VeniceVideoRetrieveResponse {
  /** "PROCESSING" while running, "COMPLETED" when done. */
  status?: string;
  average_execution_time?: number;
  execution_duration?: number;
}

interface VeniceErrorBody {
  error?: string | { message?: string };
  details?: string | Record<string, string | string[]>;
  message?: string;
  credits_refunded?: boolean;
  venice_request_id?: string;
}

const veniceVideoQueueResponseSchema: z.ZodType<VeniceVideoQueueResponse> =
  z.object({
    model: z.string().optional(),
    queue_id: z.string().optional(),
    download_url: z.string().optional(),
  });

const veniceVideoRetrieveResponseSchema: z.ZodType<VeniceVideoRetrieveResponse> =
  z.object({
    status: z.string().optional(),
    average_execution_time: z.number().optional(),
    execution_duration: z.number().optional(),
  });

const veniceVideoQuoteSchema = z.object({ quote: z.number().positive() });

async function quoteVeniceVideo(
  body: VeniceVideoQueueBody,
  logger: EndpointLogger,
  fetchQuote: typeof globalThis.fetch,
): Promise<number | undefined> {
  const { model, duration, resolution, aspect_ratio, audio, image_url } = body;
  try {
    const response = await fetchQuote(`${VENICE_VIDEO_BASE_URL}/quote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        duration,
        resolution,
        aspect_ratio,
        audio,
        // Venice reads the reference dimensions when deriving the aspect ratio.
        image_url: aspect_ratio === "auto" ? image_url : undefined,
      }),
    });
    const quote = response.ok
      ? veniceVideoQuoteSchema.safeParse(await response.json()).data?.quote
      : undefined;
    if (quote === undefined) {
      logger.warn("[Venice Video] Provider cost quote unavailable", {
        model,
        status: response.status,
      });
    }
    return quote;
  } catch (error) {
    logger.warn("[Venice Video] Provider cost quote failed", {
      model,
      error: parseError(error).message,
    });
    return undefined;
  }
}

const veniceErrorBodySchema: z.ZodType<VeniceErrorBody> = z.object({
  error: z
    .union([z.string(), z.object({ message: z.string().optional() })])
    .optional(),
  details: z
    .union([
      z.string(),
      z.record(z.string(), z.union([z.string(), z.array(z.string())])),
    ])
    .optional(),
  message: z.string().optional(),
  credits_refunded: z.boolean().optional(),
  venice_request_id: z.string().uuid().optional().catch(undefined),
});

function parseVeniceError(rawText: string): VeniceErrorBody | undefined {
  try {
    return veniceErrorBodySchema.safeParse(parseJsonData(rawText)).data;
  } catch {
    return undefined;
  }
}

/** Venice's own error text plus the status, in the provider's words. */
function veniceErrorText(
  rawText: string,
  status: number,
  body = parseVeniceError(rawText),
): string {
  const base =
    typeof body?.error === "string"
      ? body.error
      : (body?.error?.message ?? body?.message);
  const details =
    typeof body?.details === "string"
      ? body.details
      : body?.details
        ? JSON.stringify(body.details).slice(0, 200)
        : undefined;
  const detail = base
    ? details
      ? `${base}: ${details}`
      : base
    : rawText.slice(0, 300);
  return `${detail} (HTTP ${String(status)})`;
}

/**
 * Map a Venice HTTP failure to a failure the repository can classify.
 * 422 = content policy (Venice docs: "Content violation. Modify the prompt"),
 * 409 = Seedance consent flow (face media), 5xx/429 = outage/capacity.
 * The upstream text stays English so the shared refusal/outage classifier
 * (image-generation/provider-error.ts) reads it in every locale.
 */
function veniceHttpFailure(
  detail: string,
  status: number,
  t: VideoGenerationT,
  receipt?: LoggerMetadata,
): ResponseType<never> {
  if (status === 422) {
    return withRouteFailureSource(
      fail({
        message: t("post.errors.providerError", {
          // eslint-disable-next-line i18next/no-literal-string
          error: `content policy rejection: ${detail}`,
        }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      VENICE_VIDEO_POLICY_REFUSAL,
      receipt,
    );
  }
  if (status === 409) {
    return fail({
      message: t("post.errors.consentRequired", { error: detail }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }
  return fail({
    message: t("post.errors.providerError", { error: detail }),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}

export async function generateVideoWithVenice(params: {
  providerModel: string;
  prompt: string;
  durationSeconds: number;
  aspectRatio?: string;
  resolution?: string;
  negativePrompt?: string;
  generateAudio?: boolean;
  /** Seed image: a base64 data URI (own storage) or a public URL. */
  inputImageUrl?: string;
  onProviderJobId?: (
    providerJobId: string,
    jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]>,
  ) => void | Promise<void>;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
  /** Keyless pricing lookup, kept off the generation fixture ordinal. */
  fetchQuote?: typeof globalThis.fetch;
}): Promise<
  ResponseType<{
    videoBytes: Uint8Array;
    mimeType: string;
    providerJobId?: string;
    jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]>;
    quotedUpstreamCostUsd?: number;
  }>
> {
  const {
    providerModel,
    prompt,
    durationSeconds,
    aspectRatio,
    resolution,
    negativePrompt,
    generateAudio,
    inputImageUrl,
    onProviderJobId,
    logger,
    locale,
    fetchImpl: providerFetch,
    // oxlint-disable-next-line restricted/restricted-syntax -- external keyless pricing API
    fetchQuote = fetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  const apiKey = resolveWalletProviderApiKey("veniceAI");
  if (!apiKey) {
    return fail({
      message: t("post.errors.notConfigured", {
        label: "Venice.ai",
        envKey: getWalletProviderApiKeyEnvName("veniceAI"),
        url: "https://venice.ai/settings/api",
      }),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  const headers = {
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };

  const isImageToVideo = Boolean(inputImageUrl);
  const model = isImageToVideo
    ? providerModel.replace(T2V_MARKER, I2V_MARKER)
    : providerModel;

  const body: VeniceVideoQueueBody = {
    model,
    prompt,
    duration: `${String(durationSeconds)}s`,
  };
  if (veniceAudioConfigurable(model)) {
    body.audio = generateAudio ?? true;
  }
  if (resolution) {
    body.resolution = resolution;
  }
  // Image-to-video takes its framing from the seed image: older i2v ids list
  // no aspect ratios and reject one, newer ones require the value that keeps
  // the image's framing. Text-to-video requires one: a call without it was
  // rejected 400 "aspect_ratio Required" (prod 2026-11-17), so default to
  // landscape.
  if (isImageToVideo) {
    const frameAspectRatio = veniceFrameAspectRatio(model);
    if (frameAspectRatio) {
      body.aspect_ratio = frameAspectRatio;
    }
  } else {
    body.aspect_ratio = aspectRatio ?? VENICE_DEFAULT_ASPECT_RATIO;
  }
  if (negativePrompt) {
    body.negative_prompt = negativePrompt;
  }
  if (inputImageUrl) {
    body.image_url = inputImageUrl;
  }

  logger.debug("[Venice Video] Submitting generation job", {
    model,
    duration: body.duration,
    aspectRatio: body.aspect_ratio,
    resolution,
    imageToVideo: isImageToVideo,
  });

  try {
    const submitStartedAt = performance.now();
    const queueRes = await sendMediaOrder(fetchImpl)(
      `${VENICE_VIDEO_BASE_URL}/queue`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      },
    );
    const queueText = await queueRes.text();
    const jobTiming: NonNullable<MediaProviderAttempt["jobTiming"]> = {
      submitMs: Math.round(performance.now() - submitStartedAt),
      pollDelayMs: 0,
      pollRequestMs: 0,
      pollCount: 0,
      failedPollCount: 0,
      initialEtaSeconds: null,
      providerGenerationTime: null,
    };
    if (!queueRes.ok) {
      logger.error("[Venice Video] Queue failed", {
        status: queueRes.status,
        error: queueText.slice(0, 300),
        model,
        aspectRatio: body.aspect_ratio ?? null,
        resolution: body.resolution ?? null,
        duration: body.duration,
        imageToVideo: isImageToVideo,
      });
      return veniceHttpFailure(
        veniceErrorText(queueText, queueRes.status),
        queueRes.status,
        t,
      );
    }
    let queueData: VeniceVideoQueueResponse;
    try {
      queueData = veniceVideoQueueResponseSchema.parse(JSON.parse(queueText));
    } catch {
      return fail({
        message: t("post.errors.nonJsonResponse", {
          status: String(queueRes.status),
          body: queueText.slice(0, 200),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const queueId = queueData.queue_id;
    if (!queueId) {
      return fail({
        message: t("post.errors.providerHttpError", {
          status: String(queueRes.status),
          body: queueText.slice(0, 200),
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    const providerJobId = normalizeProviderJobId(queueId);
    if (providerJobId) {
      await onProviderJobId?.(providerJobId, jobTiming);
    }
    const downloadUrl = queueData.download_url;
    // Start the pricing lookup as soon as the job is accepted. Older recorded
    // queue responses keep their catalog estimate and original poll sequence.
    const quote =
      queueRes.headers.get(FIXTURE_REPLAY_HEADER) === "true"
        ? undefined
        : quoteVeniceVideo(body, logger, fetchQuote);

    logger.debug("[Venice Video] Job queued, polling", {
      queueId,
      privateDownload: Boolean(downloadUrl),
    });

    let lastResponse: Response = queueRes;
    const pollStartedAt = Date.now();
    const pollEvidence: {
      lastJobStatus: string | null;
      executionMs: number | null;
      p80ExecutionMs: number | null;
      busyPolls: number;
      nonJsonPolls: number;
    } = {
      lastJobStatus: null,
      executionMs: null,
      p80ExecutionMs: null,
      busyPolls: 0,
      nonJsonPolls: 0,
    };
    const jobPoll = new MediaJobPoll(POLL_INTERVAL_MS);
    for (let attempt = 0; jobPoll.open; attempt++) {
      const delayStartedAt = performance.now();
      await jobPoll.wait(lastResponse);
      jobTiming.pollDelayMs += Math.round(performance.now() - delayStartedAt);

      const retrieveStartedAt = performance.now();
      const retrieveRes = await fetchImpl(`${VENICE_VIDEO_BASE_URL}/retrieve`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: queueData.model ?? model,
          queue_id: queueId,
          // A private link delivers bytes in a separate request. Revoke it
          // after the download, rather than asking the status poll to clean up.
          delete_media_on_completion: !downloadUrl,
        }),
      });
      jobTiming.pollCount++;
      jobTiming.lastPollRequestId =
        extractHeaderRequestId(retrieveRes.headers)?.match(
          /^[a-z0-9_.:-]{1,160}$/i,
        )?.[0] ?? jobTiming.lastPollRequestId;
      lastResponse = retrieveRes;
      const contentType = retrieveRes.headers.get("content-type") ?? "";

      if (retrieveRes.ok && contentType.startsWith("video/")) {
        const download = await readDeliveredMedia(retrieveRes);
        jobTiming.pollRequestMs += Math.round(
          performance.now() - retrieveStartedAt,
        );
        if (!download.delivered) {
          jobTiming.failedPollCount++;
          return fail({
            message: t("post.errors.noVideoUrl"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          });
        }
        logger.debug("[Venice Video] Generation complete (inline bytes)", {
          bytes: download.buffer.byteLength,
        });
        return success({
          videoBytes: download.buffer,
          mimeType: contentType.split(";")[0]?.trim() ?? "video/mp4",
          providerJobId,
          jobTiming,
          quotedUpstreamCostUsd: await quote,
        });
      }

      const retrieveText = await retrieveRes.text();
      jobTiming.pollRequestMs += Math.round(
        performance.now() - retrieveStartedAt,
      );
      if (!retrieveRes.ok) {
        jobTiming.failedPollCount++;
        // A failed job's receipt includes credits_refunded, even when the
        // upstream refund failed. A bare 503 or 429 can still be capacity.
        const providerError = parseVeniceError(retrieveText);
        const providerRefund = providerError?.credits_refunded;
        const capacityStatus =
          retrieveRes.status === 503 || retrieveRes.status === 429;
        if (providerRefund === undefined && capacityStatus) {
          pollEvidence.busyPolls++;
          logger.warn("[Venice Video] Busy while polling, retrying", {
            attempt,
            status: retrieveRes.status,
          });
          continue;
        }
        const detail = veniceErrorText(
          retrieveText,
          retrieveRes.status,
          providerError,
        );
        const explicitRefusal =
          classifyImageProviderError(detail) ===
            ImageProviderFailureKind.CONTENT_POLICY ||
          /\b(?:moderat\w*|policy|prompt was rejected)\b/i.test(detail);
        // A refund flag is a terminal job receipt, even on a capacity status
        // and even when Venice could not issue the refund.
        const failedRender =
          providerRefund !== undefined &&
          !explicitRefusal &&
          (capacityStatus ||
            (retrieveRes.status === 422 &&
              typeof providerError?.error === "string"));
        const pollReceipt = jobPoll.receipt(retrieveRes);
        const providerRequestId =
          pollReceipt.providerRequestId ??
          providerError?.venice_request_id ??
          null;
        jobTiming.lastPollRequestId =
          providerRequestId ?? jobTiming.lastPollRequestId;
        const receipt = {
          ...pollReceipt,
          providerRequestId,
          providerModel: queueData.model ?? model,
          providerJobId: providerJobId ?? null,
          providerCreditsRefunded: providerRefund ?? null,
          providerFailureKind: failedRender
            ? "render-failed"
            : retrieveRes.status === 422
              ? "content-policy"
              : "http-error",
          ...pollEvidence,
        };
        logger.error("[Venice Video] Retrieve failed", {
          ...receipt,
          error: retrieveText.slice(0, 300),
          occurrenceEvidence: receipt,
        });
        if (failedRender) {
          return withRouteFailureSource(
            fail({
              message: t("post.errors.providerError", { error: detail }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            VENICE_VIDEO_JOB_FAILED,
            { ...receipt, httpStatus: retrieveRes.status },
          );
        }
        return veniceHttpFailure(detail, retrieveRes.status, t, {
          ...receipt,
          httpStatus: retrieveRes.status,
        });
      }

      let statusData: VeniceVideoRetrieveResponse;
      try {
        statusData = veniceVideoRetrieveResponseSchema.parse(
          JSON.parse(retrieveText),
        );
      } catch {
        jobTiming.failedPollCount++;
        pollEvidence.nonJsonPolls++;
        logger.warn("[Venice Video] Non-JSON poll response, retrying", {
          attempt,
        });
        continue;
      }

      recordMediaProviderAnswer(retrieveRes, statusData.status);
      pollEvidence.lastJobStatus = statusData.status ?? null;
      pollEvidence.executionMs = statusData.execution_duration ?? null;
      jobTiming.providerGenerationTime =
        statusData.execution_duration ?? jobTiming.providerGenerationTime;
      pollEvidence.p80ExecutionMs = statusData.average_execution_time ?? null;
      // Venice's own estimate for this model: a render inside it is not slow.
      if (statusData.average_execution_time !== undefined) {
        jobTiming.initialEtaSeconds ??=
          statusData.average_execution_time / 1000;
      }
      logger.debug("[Venice Video] Poll status", {
        attempt,
        status: statusData.status,
        elapsedMs: statusData.execution_duration,
        p80Ms: statusData.average_execution_time,
      });

      if (statusData.status === "COMPLETED" && downloadUrl) {
        // Venice permits retrying the same private link after an interrupted
        // transfer. An HTTP refusal, expiry or rate limit uses its own status.
        let download = await downloadPrivateVideo(downloadUrl, fetchImpl);
        const retriedDownload =
          !download.delivered && download.reason !== "httpStatus";
        if (retriedDownload) {
          download = await downloadPrivateVideo(downloadUrl, fetchImpl);
        }
        if (!download.delivered) {
          const evidence = {
            providerModel: queueData.model ?? model,
            providerJobId,
            status: download.status,
            reason: download.reason,
            retriedDownload,
          };
          logger.error(
            "[Venice Video] Completed job download failed",
            evidence,
          );
          return withRouteFailureSource(
            fail({
              message: t("post.errors.storageFailed"),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
            "handler-result",
            VENICE_VIDEO_DOWNLOAD_FAILED,
            evidence,
          );
        }
        const bytes = download.buffer;
        const fileType = download.contentType;
        try {
          await fetchImpl(downloadUrl, { method: "DELETE" });
        } catch (revokeError) {
          logger.warn("[Venice Video] Download link revoke failed", {
            error: parseError(revokeError).message,
          });
        }
        logger.debug("[Venice Video] Generation complete (download link)", {
          bytes: bytes.byteLength,
        });
        return success({
          videoBytes: bytes,
          mimeType: fileType.startsWith("video/")
            ? (fileType.split(";")[0]?.trim() ?? "video/mp4")
            : "video/mp4",
          providerJobId,
          jobTiming,
          quotedUpstreamCostUsd: await quote,
        });
      }
      if (statusData.status !== "PROCESSING") {
        // Venice serves completed output as inline video or through the
        // private URL returned by queue. Neither is present on this reply.
        logger.error("[Venice Video] Poll ended without a video", {
          providerModel: queueData.model ?? model,
          providerJobId,
          ...pollEvidence,
        });
        return fail({
          message: t("post.errors.noVideoUrl"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
    }

    // The user sees "timed out, not charged"; without this row the server
    // kept no trace of the job (prod 2026-12-19 YcWE37xt_kq9-Hn9). Venice's
    // own execution time and p80 say whether the job was slow or stuck.
    logger.error(
      "[Venice Video] Job still running at the media-job safety bound",
      {
        providerJobId: providerJobId ?? null,
        model: queueData.model ?? model,
        ...pollEvidence,
        lastPollHttpStatus: lastResponse.status,
        pollAttempts: jobPoll.polls,
        elapsedMs: Date.now() - pollStartedAt,
        lastPollResponseDate: readProviderResponseDate(lastResponse.headers),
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
    logger.error("[Venice Video] Request failed", {
      error: errorMessage,
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.providerError", { error: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
