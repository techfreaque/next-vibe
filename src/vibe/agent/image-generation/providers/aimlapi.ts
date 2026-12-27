import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  fetchPublicUrl,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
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
} from "../../ai-stream/providers/route-stall-breaker";
import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import { parseAimlApiFamilyRestriction } from "../../shared/aimlapi-family-restriction";
import {
  aimlapiGuard,
  parseAimlapiEndUserBlockUntil,
} from "../../shared/aimlapi-guard";
import { markMediaFailureLogged } from "../../shared/media-tool-timing";
import { pollDelay } from "../../shared/poll-delay";
import {
  extractHeaderRequestId,
  readProviderResponseDate,
} from "../../shared/provider-job-id";
import { parseRetryAfterMs } from "../../shared/retry-after";
import { parseAspectRatio } from "../aspect-ratio";
import { scopedTranslation } from "../i18n";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
  isProviderModelUnderMaintenance,
  isUndecodableImageReference,
} from "../provider-error";
import { aimlapiEndUserBlocks } from "./aimlapi-end-user-block";

/**
 * AI/ML API (aimlapi.com) image generation, OpenAI format:
 * POST /v1/images/generations -> { data: [{ url }], meta.usage.usd_spent }.
 * `meta.usage.usd_spent` is the real charge (matched the balance delta on
 * every trial image) and goes to the repository as the upstream cost.
 *
 * Each model family takes its own request shape (docs-json per model):
 * - Seedream: `size` { width, height }. Their default "2K" is billed $0.042;
 *   every size up to 2,601,123 px is $0.024 (docs.aimlapi.com, 2026-12-06), so
 *   an explicit size under that limit is always sent. A single reference
 *   goes in `image_url` on the same endpoint.
 * - Google Gemini image (Nano Banana): `aspect_ratio` + `resolution` "1K"
 *   (token-billed, 1K is the cheapest output); a reference goes in
 *   `image_urls` on the same endpoint. Without a ratio or reference their
 *   default is 16:9, so a square is sent explicitly.
 * - OpenAI GPT Image: `size` "WxH" (min 655,360 px, multiples of 16) at their
 *   default quality; a reference goes to POST /v1/images/edits as multipart.
 * - FLUX 1.1 Pro: `image_size` in multiples of 32. Ultra: `aspect_ratio`.
 */

const AIMLAPI_IMAGES_URL = "https://api.aimlapi.com/v1/images/generations";
export const AIMLAPI_IMAGE_ACCOUNT_POLICY = "aimlapi-image-account-policy";

/**
 * Largest request body AI/ML API's gateway accepts: 20 MiB. Measured
 * 2026-12-19 (not documented): bodies up to 20.87 MB reached the API, 21.50 MB
 * and up got HTTP 413 "Request is too large" (prod 9izpETi0IGf5E9qV, a
 * Studio reference sent inline as base64, which adds a third).
 */
export const AIMLAPI_MAX_REQUEST_BYTES = 20 * 1024 * 1024;

/** Bytes of a JSON or multipart request body as it goes on the wire. */
export async function aimlapiRequestBytes(
  body: string | FormData,
): Promise<number> {
  if (typeof body === "string") {
    return Buffer.byteLength(body, "utf8");
  }
  return (await new Response(body).arrayBuffer()).byteLength;
}
const AIMLAPI_IMAGE_EDITS_URL = "https://api.aimlapi.com/v1/images/edits";
const AIMLAPI_SEEDREAM_55 = "aimlapi/seedream-5.5-uncensored";
const AIMLAPI_FLUX_PRO = "blackforestlabs/flux-pro-1.1";
const AIMLAPI_FLUX_PRO_ULTRA = "blackforestlabs/flux-pro-1.1-ultra";
const AIMLAPI_5XX_RETRY_DELAY_MS = 1000;
/**
 * Longest supplier Retry-After we wait out before the single retry. A longer
 * ask (an overload that outlasts a user's wait) fails with the header in the
 * evidence instead of retrying blind after 1 s (prod 2026-12-14: Seedream
 * HTTP 529 "temporarily overloaded" twice, 1 s apart).
 */
const AIMLAPI_MAX_RETRY_AFTER_MS = 30_000;

type AimlapiImageFamily = "gemini" | "gptImage" | "sized";

/**
 * Gemini models whose reference edits run under a separate "-edit" id: the
 * plain id is text to image only (docs.aimlapi.com, both ids validated
 * 2026-12-14). Nano Banana 3 / 2.1 take image_urls on their own id.
 */
const AIMLAPI_GEMINI_EDIT_MODELS: Readonly<Record<string, string>> = {
  "google/gemini-3-pro-image-preview": "google/gemini-3-pro-image-preview-edit",
};

/** Request shape of a providerModel (see the family notes above). */
export function aimlapiImageFamily(providerModel: string): AimlapiImageFamily {
  if (providerModel.startsWith("google/gemini-")) {
    return "gemini";
  }
  if (providerModel.startsWith("openai/gpt-image-")) {
    return "gptImage";
  }
  return "sized";
}

/** Aspect ratios every Gemini image model on AI/ML API accepts. */
export const AIMLAPI_GEMINI_ASPECT_RATIOS = [
  "1:1",
  "16:9",
  "9:16",
  "4:3",
  "3:4",
] as const;

/** GPT Image sizes per ratio: ~1 MP, multiples of 16, >= 655,360 px. */
const GPT_IMAGE_SIZE_BY_ASPECT_RATIO: Readonly<Record<string, string>> = {
  "1:1": "1024x1024",
  "3:2": "1536x1024",
  "2:3": "1024x1536",
  "16:9": "1536x864",
  "9:16": "864x1536",
  "4:3": "1280x960",
  "3:4": "960x1280",
  "21:9": "1792x768",
};

/** Aspect ratios the GPT Image routes offer (keys of the size table). */
export const AIMLAPI_GPT_IMAGE_ASPECT_RATIOS = Object.keys(
  GPT_IMAGE_SIZE_BY_ASPECT_RATIO,
);

/** "WxH" for a GPT Image ratio; unknown ratios fall back to square. */
export function aimlapiGptImageSize(aspectRatio: string | undefined): string {
  return (
    (aspectRatio ? GPT_IMAGE_SIZE_BY_ASPECT_RATIO[aspectRatio] : undefined) ??
    "1024x1024"
  );
}

/** ~2.1 MP per ratio, below the 2,601,123 px price step; multiples of 16. */
const SIZE_BY_ASPECT_RATIO: Readonly<
  Record<string, { width: number; height: number }>
> = {
  "1:1": { width: 1440, height: 1440 },
  "16:9": { width: 1920, height: 1088 },
  "9:16": { width: 1088, height: 1920 },
  "4:3": { width: 1600, height: 1200 },
  "3:4": { width: 1200, height: 1600 },
  "3:2": { width: 1776, height: 1184 },
  "2:3": { width: 1184, height: 1776 },
  "21:9": { width: 2240, height: 960 },
};
const DEFAULT_ASPECT_RATIO = "1:1";

/** Explicit size for a ratio; unknown ratios fall back to square. */
export function aimlapiImageSize(aspectRatio: string | undefined): {
  width: number;
  height: number;
} {
  return (
    (aspectRatio ? SIZE_BY_ASPECT_RATIO[aspectRatio] : undefined) ??
    SIZE_BY_ASPECT_RATIO[DEFAULT_ASPECT_RATIO] ?? { width: 1440, height: 1440 }
  );
}

const moderationDetailsSchema = z
  .object({ moderation_stage: z.string().optional() })
  .nullish()
  .catch(undefined);

interface AimlapiImageResponse {
  data?: Array<{ url?: string | null; b64_json?: string | null }> | null;
  meta?: {
    usage?: { usd_spent?: number | null; credits_used?: number | null } | null;
  } | null;
  error?:
    | {
        name?: string;
        message?: string;
        code?: string;
        moderation_details?: z.infer<typeof moderationDetailsSchema>;
      }
    | string
    | null;
  moderation_details?: z.infer<typeof moderationDetailsSchema>;
  message?: string | string[];
}

const aimlapiImageResponseSchema: z.ZodType<AimlapiImageResponse> = z.object({
  data: z
    .array(
      z.object({
        url: z.string().nullable().optional(),
        b64_json: z.string().nullable().optional(),
      }),
    )
    .nullable()
    .optional(),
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
  error: z
    .union([
      z.object({
        name: z.string().optional().catch(undefined),
        message: z.string().optional().catch(undefined),
        code: z.string().optional().catch(undefined),
        moderation_details: moderationDetailsSchema,
      }),
      z.string(),
    ])
    .nullable()
    .optional(),
  moderation_details: moderationDetailsSchema,
  message: z.union([z.string(), z.array(z.string())]).optional(),
});

function errorTextOf(body: AimlapiImageResponse | null, raw: string): string {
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
  return raw.slice(0, 300);
}

/**
 * HTTP 400 bodies that are the provider's own content decision, not a fault:
 * a prompt the provider will not run, or an output its copyright filter
 * withheld (Seedream, prod 2026-12-07: "The request failed because the output
 * image may be related to copyright restrictions. Request id: <id>"). Both
 * are returned to the user as a refusal and never billed.
 */
const AIMLAPI_POLICY_REFUSALS = [
  {
    kind: "usagePolicy",
    pattern:
      /^this request cannot be processed due to provider['’]s usage policy violation\.?$/i,
  },
  {
    kind: "copyrightOutput",
    pattern:
      /^the request failed because the output image may be related to copyright restrictions\.(?:\s*request id:\s*[\w-]+\.?)?$/i,
  },
  {
    kind: "safetySystem",
    // The request ID can appear only in the response headers on HTTP 200.
    pattern:
      /^your request was rejected by the safety system\. if you believe this is an error, contact us at help@aimlapi\.com(?: and include the request id [\w-]{1,128})?\.?(?:\s+safety_violations=\[[^\]]*\]\.?)?$/i,
  },
] as const;

/** When the provider's end-user block lapses, in the reader's locale (UTC). */
function formatBlockedUntil(until: number, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(until));
}

/**
 * Stable class of a failed AI/ML API image reply for error grouping. The
 * stored row keeps the full text; prompt length, size, reference flag and
 * request ids vary per request and split one supplier failure into one
 * error_logs group per request (prod 2026-12-14: 16 groups for one end-user
 * block, 4 for one Seedream HTTP 529 burst, 5 for Nano Banana 3 HTTP 500).
 */
export function aimlapiImageFailureClass(
  status: number,
  errorMessage: string,
): string {
  if (isProviderModelUnderMaintenance(errorMessage)) {
    return "model-maintenance";
  }
  if (/overloaded/i.test(errorMessage)) {
    return "overloaded";
  }
  if (/completed without returning any image output/i.test(errorMessage)) {
    return "no-image-output";
  }
  if (
    /proxy read timeout|origin web server did not return a complete response/i.test(
      errorMessage,
    )
  ) {
    return "proxy-read-timeout";
  }
  if (/error while downloading:.*no such host/i.test(errorMessage)) {
    return "staging-cdn-dns";
  }
  if (isAimlapiStagingFailure(errorMessage)) {
    return "staging-download-timeout";
  }
  if (/error while downloading/i.test(errorMessage)) {
    return "reference-download";
  }
  if (/requests for this end user .*are blocked until/i.test(errorMessage)) {
    return "end-user-blocked";
  }
  if (/rate limit|too many requests/i.test(errorMessage) || status === 429) {
    return "rate-limited";
  }
  if (isAimlapiInvalidParameter(status, errorMessage)) {
    return "invalid-parameter";
  }
  return `http-${String(status)}`;
}

/**
 * AI/ML API could not fetch a reference it staged on its own hosts
 * The provider reports CDN DNS misses and download timeouts with either
 * `url=` or `url: ` before the URL. Retry once and keep the error
 * classified as a provider failure.
 */
export function isAimlapiStagingFailure(errorMessage: string): boolean {
  return (
    /error while downloading:\s*https?:\/\/mcdn\.freecdn\.io\/[^\s,]+.*no such host/i.test(
      errorMessage,
    ) ||
    /timeout while downloading url[=:]\s*https?:\/\/(?:files\.aimlapi\.com|mcdn\.freecdn\.io)\//i.test(
      errorMessage,
    )
  );
}

/**
 * AI/ML API's own request validation: "The parameter `image` specified in
 * the request are not valid: ..." (prod 2026-12-15, a 33:1 reference on
 * Seedream). The words are the provider's, so the user gets our message and
 * the log keeps theirs.
 */
export function isAimlapiInvalidParameter(
  status: number,
  errorMessage: string,
): boolean {
  return (
    (status === 400 || status === 422) &&
    !isAimlapiStagingFailure(errorMessage) &&
    /\bparameter\b.*\bspecified in the request (?:are|is) not valid\b/i.test(
      errorMessage,
    )
  );
}

/** Why our own read of a reference link failed (logged, never sent). */
interface ReferenceReadFailure {
  host: string;
  status: number | null;
  reason: "http-status" | "unknown-host" | "guard" | "fetch-error";
  error: string | null;
}

/**
 * The reference as a multipart file part (data URI or https URL). We read it
 * ourselves, before the provider sees anything: an unreachable link (prod
 * 2026-12-14: a model-invented host, `getaddrinfo ENOTFOUND`) is a bad
 * reference, never an AI/ML API failure.
 */
async function referenceFile(
  inputMediaUrl: string,
  fetchImpl: typeof globalThis.fetch,
): Promise<File | ReferenceReadFailure> {
  const host = URL.canParse(inputMediaUrl)
    ? new URL(inputMediaUrl).host
    : "data";
  try {
    // A link is read through the SSRF guard (no private targets, no
    // rebinding); a data URI never leaves the process.
    let guardRefusal: string | null = null;
    const response = inputMediaUrl.startsWith("data:")
      ? await fetchImpl(inputMediaUrl)
      : await fetchPublicUrl(inputMediaUrl, fetchImpl, {}, (outcome) => {
          guardRefusal = outcome.refusal;
        });
    if (!response) {
      return {
        host,
        status: null,
        reason:
          guardRefusal === UNKNOWN_HOST_REFUSAL ? "unknown-host" : "guard",
        error: guardRefusal,
      };
    }
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      return {
        host,
        status: response.status,
        reason: "http-status",
        error: null,
      };
    }
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    const extension =
      type === "image/jpeg" ? "jpg" : type === "image/webp" ? "webp" : "png";
    return new File([await response.arrayBuffer()], `reference.${extension}`, {
      type: type || "image/png",
    });
  } catch (error) {
    return {
      host,
      status: null,
      reason: "fetch-error",
      error: parseError(error).message.slice(0, 200),
    };
  }
}

/** One request for the model family: JSON generation or multipart edit. */
async function buildAimlapiImageRequest(params: {
  providerModel: string;
  prompt: string;
  safetyIdentifier: string;
  aspectRatio?: string;
  inputMediaUrl?: string;
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  | {
      url: string;
      body: string | FormData;
      submittedSize: string;
    }
  | { referenceFailure: ReferenceReadFailure }
> {
  const {
    providerModel,
    prompt,
    safetyIdentifier,
    aspectRatio,
    inputMediaUrl,
    fetchImpl,
  } = params;
  if (providerModel === AIMLAPI_FLUX_PRO_ULTRA) {
    const ratio = aspectRatio ?? DEFAULT_ASPECT_RATIO;
    return {
      url: AIMLAPI_IMAGES_URL,
      body: JSON.stringify({
        model: providerModel,
        prompt,
        safety_identifier: safetyIdentifier,
        aspect_ratio: ratio,
      }),
      submittedSize: ratio,
    };
  }
  if (providerModel === AIMLAPI_FLUX_PRO) {
    const ratio = parseAspectRatio(aspectRatio ?? DEFAULT_ASPECT_RATIO) ?? 1;
    const shortSide = Math.max(
      256,
      Math.round(32 * Math.min(ratio, 1 / ratio)) * 32,
    );
    const imageSize =
      ratio >= 1
        ? { width: 1024, height: shortSide }
        : { width: shortSide, height: 1024 };
    return {
      url: AIMLAPI_IMAGES_URL,
      body: JSON.stringify({
        model: providerModel,
        prompt,
        safety_identifier: safetyIdentifier,
        image_size: imageSize,
      }),
      submittedSize: `${imageSize.width}x${imageSize.height}`,
    };
  }
  const family = aimlapiImageFamily(providerModel);
  if (family === "gemini") {
    // No ratio and no reference: their default is 16:9, never what was asked.
    const ratio = aspectRatio ?? (inputMediaUrl ? undefined : "1:1");
    return {
      url: AIMLAPI_IMAGES_URL,
      body: JSON.stringify({
        model:
          (inputMediaUrl
            ? AIMLAPI_GEMINI_EDIT_MODELS[providerModel]
            : undefined) ?? providerModel,
        prompt,
        safety_identifier: safetyIdentifier,
        resolution: "1K",
        ...(ratio ? { aspect_ratio: ratio } : {}),
        ...(inputMediaUrl ? { image_urls: [inputMediaUrl] } : {}),
      }),
      submittedSize: `1K ${ratio ?? "reference"}`,
    };
  }
  if (family === "gptImage") {
    const size = aimlapiGptImageSize(aspectRatio);
    if (!inputMediaUrl) {
      return {
        url: AIMLAPI_IMAGES_URL,
        body: JSON.stringify({
          model: providerModel,
          prompt,
          safety_identifier: safetyIdentifier,
          size,
          response_format: "url",
        }),
        submittedSize: size,
      };
    }
    const file = await referenceFile(inputMediaUrl, fetchImpl);
    if (!(file instanceof File)) {
      return { referenceFailure: file };
    }
    const form = new FormData();
    form.append("model", providerModel);
    form.append("prompt", prompt);
    form.append("safety_identifier", safetyIdentifier);
    form.append("size", size);
    form.append("response_format", "url");
    form.append("image", file);
    return { url: AIMLAPI_IMAGE_EDITS_URL, body: form, submittedSize: size };
  }
  const size = aimlapiImageSize(aspectRatio);
  return {
    url: AIMLAPI_IMAGES_URL,
    body: JSON.stringify({
      model: providerModel,
      prompt,
      safety_identifier: safetyIdentifier,
      size,
      response_format: "url",
      ...(providerModel === AIMLAPI_SEEDREAM_55 && inputMediaUrl
        ? { image_url: inputMediaUrl }
        : {}),
    }),
    submittedSize: `${String(size.width)}x${String(size.height)}`,
  };
}

export async function generateWithAimlapi(params: {
  providerModel: string;
  prompt: string;
  safetyIdentifier: string;
  aspectRatio?: string;
  /** Reference image (data URI or URL) for Seedream, Gemini and GPT Image. */
  inputMediaUrl?: string;
  nextRouteAvailable?: boolean;
  onProviderJobId?: (providerJobId: string) => void;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
  /** Override backoff before the single HTTP 5xx retry (tests). */
  retryDelayMs?: number;
}): Promise<
  ResponseType<{
    imageUrl: string;
    upstreamCostUsd?: number;
    providerJobId?: string;
    providerEdgeId?: string;
    providerResponseDate?: string;
    submittedSize?: string;
    responseHeadersMs?: number;
    firstBodyMs?: number;
    refusal?: { kind: "contentPolicy"; message: string };
  }>
> {
  const {
    providerModel,
    prompt,
    safetyIdentifier,
    aspectRatio,
    inputMediaUrl,
    nextRouteAvailable,
    onProviderJobId,
    logger,
    locale,
    fetchImpl,
    retryDelayMs = AIMLAPI_5XX_RETRY_DELAY_MS,
  } = params;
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
    logger.info(OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED, {
      model: providerModel,
      refusalKind: "endUserBlocked",
      blockedUntil: new Date(blockedUntil).toISOString(),
    });
    return success({
      imageUrl: "",
      refusal: {
        kind: "contentPolicy",
        message: t("post.errors.providerRequestBlocked", {
          until: formatBlockedUntil(blockedUntil, locale),
        }),
      },
    });
  }

  const cooldownUntil = await aimlapiGuard.policyCooldownUntil(
    safetyIdentifier,
    providerModel,
  );
  if (cooldownUntil !== undefined) {
    logger.info(OperationalOutcome.AIMLAPI_POLICY_COOLDOWN_REFUSED, {
      surface: "image",
      model: providerModel,
      cooldownUntil: new Date(cooldownUntil).toISOString(),
    });
    return success({
      imageUrl: "",
      refusal: {
        kind: "contentPolicy",
        message: t("post.errors.providerPromptRejected"),
      },
    });
  }

  const burst = await aimlapiGuard.consumeBurstLimit(safetyIdentifier, "media");
  if (!burst.allowed) {
    logger.info(OperationalOutcome.AIMLAPI_BURST_RATE_LIMITED, {
      surface: "image",
      model: providerModel,
      retryAfterSeconds: burst.retryAfterSeconds,
    });
    return markMediaFailureLogged(
      fail({
        message: t("post.errors.providerOutage", {
          error: `HTTP 429 (${String(burst.retryAfterSeconds)}s)`,
        }),
        errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
        expected: true,
      }),
    );
  }

  // The request on the wire when an exception ends the call: a connection
  // reset after minutes of work and one before any answer looked the same
  // (prod 2026-12-24 7EZHGjVS stored only "ECONNRESET").
  let openRequest:
    | {
        attempt: number;
        startedAt: string;
        startedAtMs: number;
        httpStatus: number | null;
        providerJobId: string | null;
      }
    | undefined;
  try {
    // A reference link we cannot read ourselves (gone, 404, unknown host): the
    // request never reaches AI/ML API, so it is a reference problem the user
    // can fix (localized NOT_FOUND), logged with the reason, not a provider
    // error.
    const referenceUnreadable = (
      failure: ReferenceReadFailure,
    ): ResponseType<never> => {
      if (failure.reason === "unknown-host") {
        // A host that does not exist (NXDOMAIN): a missing link, answered
        // like describe_image's (info receipt + the link message).
        logger.info(OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN, {
          tool: "generate-image",
          host: failure.host,
          model: providerModel,
          provider: "aimlapi",
        });
        return fail({
          message: t("post.errors.referenceUnavailable"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.warn("[AIMLAPI Images] Reference image could not be read", {
        model: providerModel,
        referenceHost: failure.host,
        referenceStatus: failure.status,
        failureClass: `reference-${failure.reason}`,
        referenceError: failure.error,
      });
      return fail({
        message: t("post.errors.referenceUnavailable"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    };
    let request = await buildAimlapiImageRequest({
      providerModel,
      prompt,
      safetyIdentifier,
      aspectRatio,
      inputMediaUrl,
      fetchImpl,
    });
    if ("referenceFailure" in request) {
      return referenceUnreadable(request.referenceFailure);
    }
    const { submittedSize } = request;
    // A reference so large the request passes AI/ML API's body limit: the
    // gateway would answer 413 before the model runs. Tell the user before
    // the call; the image is never altered.
    const requestBytes = await aimlapiRequestBytes(request.body);
    if (inputMediaUrl && requestBytes > AIMLAPI_MAX_REQUEST_BYTES) {
      logger.info(OperationalOutcome.AIMLAPI_REFERENCE_TOO_LARGE, {
        model: providerModel,
        requestBytes,
        limitBytes: AIMLAPI_MAX_REQUEST_BYTES,
        inline: inputMediaUrl.startsWith("data:"),
      });
      return fail({
        message: t("post.errors.referenceFileTooLarge", {
          // Inline base64 is a third larger than the file it carries.
          sizeMb: (
            (inputMediaUrl.startsWith("data:")
              ? (requestBytes * 3) / 4
              : requestBytes) /
            (1024 * 1024)
          ).toFixed(1),
          maxMb: String(
            Math.floor(
              (inputMediaUrl.startsWith("data:")
                ? (AIMLAPI_MAX_REQUEST_BYTES * 3) / 4
                : AIMLAPI_MAX_REQUEST_BYTES) /
                (1024 * 1024),
            ),
          ),
          model: "AI/ML API",
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      });
    }
    logger.debug("[AIMLAPI Images] Generating image", {
      model: providerModel,
      size: submittedSize,
      hasReference: Boolean(inputMediaUrl),
      promptLength: prompt.length,
    });
    const headers: Record<string, string> = {
      // eslint-disable-next-line i18next/no-literal-string
      Authorization: `Bearer ${agentEnv.AIMLAPI_API_KEY}`,
    };
    // Multipart (an edit): fetch sets the boundary content type itself.
    if (typeof request.body === "string") {
      headers["Content-Type"] = "application/json";
    }
    const seedream = providerModel === AIMLAPI_SEEDREAM_55;
    if (seedream) {
      logger.info(OperationalOutcome.AIMLAPI_SEEDREAM_SUBMITTED);
    }

    let previousFailure:
      | {
          status: number;
          providerJobId: string | null;
          edgeRequestId: string | null;
          requestStartedAt: string;
          responseDate: string | null;
          responseHeadersMs: number;
          responseBodyMs: number;
          retryAfterMs: number | null;
        }
      | undefined;
    let lastRetryAfterMs: number | null = null;
    let attempt = 0;

    for (; attempt < 2; attempt++) {
      if (attempt > 0 && typeof request.body !== "string") {
        // Multipart FormData may have been consumed by the failed attempt;
        // rebuild it cleanly before the single retry.
        const rebuilt = await buildAimlapiImageRequest({
          providerModel,
          prompt,
          safetyIdentifier,
          aspectRatio,
          inputMediaUrl,
          fetchImpl,
        });
        if ("referenceFailure" in rebuilt) {
          return referenceUnreadable(rebuilt.referenceFailure);
        }
        request = rebuilt;
      }

      const requestStartedAt = performance.now();
      const requestStartedAtIso = new Date().toISOString();
      openRequest = {
        attempt: attempt + 1,
        startedAt: requestStartedAtIso,
        startedAtMs: requestStartedAt,
        httpStatus: null,
        providerJobId: null,
      };
      const response = await fetchImpl(request.url, {
        method: "POST",
        headers,
        body: request.body,
      });
      const responseHeadersMs = Math.round(
        performance.now() - requestStartedAt,
      );
      openRequest.httpStatus = response.status;
      openRequest.providerJobId =
        extractHeaderRequestId(response.headers, [
          "x-request-id",
          "request-id",
        ]) ?? null;
      const text = await response.text();
      openRequest = undefined;
      const firstBodyMs = Math.round(performance.now() - requestStartedAt);
      let data: AimlapiImageResponse | null = null;
      try {
        const parsed = aimlapiImageResponseSchema.safeParse(JSON.parse(text));
        data = parsed.success ? parsed.data : null;
      } catch {
        data = null;
      }
      const providerJobId = extractHeaderRequestId(response.headers, [
        "x-request-id",
        "request-id",
      ]);
      if (providerJobId) {
        onProviderJobId?.(providerJobId);
      }
      const providerEdgeId = response.headers
        .get("cf-ray")
        ?.match(/^[a-z0-9._:-]{1,128}$/i)?.[0];
      const providerResponseDate =
        readProviderResponseDate(response.headers) ?? undefined;
      const imageUrl = data?.data?.find((item) => item.url)?.url ?? undefined;
      if (!response.ok || !data || !imageUrl) {
        const errorMessage = errorTextOf(data, text);
        const failureClass = aimlapiImageFailureClass(
          response.status,
          errorMessage,
        );
        // A model-wide maintenance refusal will also reject an immediate
        // resubmission. Return the failure to the repository's route selector.
        const modelUnderMaintenance = failureClass === "model-maintenance";
        const transientHttp5xx =
          !response.ok && response.status >= 500 && response.status < 600;
        // AI/ML API's gateway sometimes returns HTTP 200 with a JSON error body
        // when the upstream origin hits its 120s Proxy Read Timeout window.
        const transientProxyTimeout =
          response.ok &&
          /proxy read timeout|origin web server did not return a complete response/i.test(
            errorMessage,
          );
        // AI/ML API stages references on its own hosts; a DNS miss or a
        // download timeout there is theirs and transient, never our input.
        const transientStagingDnsFailure =
          response.status === 400 &&
          Boolean(inputMediaUrl) &&
          isAimlapiStagingFailure(errorMessage);
        // The supplier's own Retry-After (HTTP 529/503 overloads) beats our
        // 1 s default; one longer than we can wait fails now with the header
        // in the evidence instead of a blind retry.
        const retryAfterMs = transientHttp5xx
          ? parseRetryAfterMs(response.headers)
          : null;
        const receipt = {
          status: response.status,
          providerJobId: providerJobId ?? null,
          edgeRequestId: providerEdgeId ?? null,
          requestStartedAt: requestStartedAtIso,
          responseDate: providerResponseDate ?? null,
          responseHeadersMs,
          responseBodyMs: firstBodyMs,
          retryAfterMs,
        };
        if (retryAfterMs !== null) {
          lastRetryAfterMs = retryAfterMs;
        }
        // Never automatically retry a prompt the provider refused for content
        // policy, even if wrapped in an HTTP 5xx status.
        const isPolicyRefusalBody =
          !errorMessage.trimStart().startsWith("{") &&
          !isAimlapiInvalidParameter(response.status, errorMessage) &&
          !isUndecodableImageReference(errorMessage) &&
          !isAimlapiStagingFailure(errorMessage) &&
          (AIMLAPI_POLICY_REFUSALS.some(({ pattern }) =>
            pattern.test(errorMessage.trim()),
          ) ||
            classifyImageProviderError(errorMessage) ===
              ImageProviderFailureKind.CONTENT_POLICY);
        if (
          !modelUnderMaintenance &&
          !isPolicyRefusalBody &&
          !(nextRouteAvailable && transientHttp5xx) &&
          (transientHttp5xx ||
            transientProxyTimeout ||
            transientStagingDnsFailure) &&
          attempt === 0 &&
          (retryAfterMs === null || retryAfterMs <= AIMLAPI_MAX_RETRY_AFTER_MS)
        ) {
          previousFailure = receipt;
          logger.info(
            transientHttp5xx
              ? "[AIMLAPI Images] Retrying after transient upstream HTTP 5xx"
              : "[AIMLAPI Images] Retrying after transient upstream error",
            {
              status: response.status,
              model: providerModel,
              size: submittedSize,
              providerJobId: providerJobId ?? null,
              hasReference: Boolean(inputMediaUrl),
              retryAfterMs,
              ...(!transientHttp5xx && { reason: failureClass }),
            },
          );
          await pollDelay(Math.max(retryDelayMs, retryAfterMs ?? 0), response);
          continue;
        }
        const endUserBlockUntilMs = parseAimlapiEndUserBlockUntil(
          response.status,
          errorMessage,
        );
        if (endUserBlockUntilMs !== undefined) {
          await aimlapiEndUserBlocks.record(
            safetyIdentifier,
            endUserBlockUntilMs,
            Date.now(),
          );
          // One error per block (later calls short-circuit above); the
          // provider's own decision, so it stays an error and is never billed.
          logger.error("[AIMLAPI Images] Provider blocked the end user", {
            status: response.status,
            model: providerModel,
            refusalKind: "endUserBlocked",
            blockedUntil: new Date(endUserBlockUntilMs).toISOString(),
            providerJobId,
          });
          return success({
            imageUrl: "",
            providerJobId,
            responseHeadersMs,
            firstBodyMs,
            refusal: {
              kind: "contentPolicy",
              message: t("post.errors.providerRequestBlocked", {
                until: formatBlockedUntil(endUserBlockUntilMs, locale),
              }),
            },
          });
        }
        const error = data?.error;
        const moderationStage =
          data?.moderation_details?.moderation_stage ??
          (typeof error === "object"
            ? error?.moderation_details?.moderation_stage
            : undefined);
        const inputModeration =
          response.status === 400 &&
          typeof error === "object" &&
          error?.code === "moderation_blocked" &&
          moderationStage === "input";
        const familyRestriction =
          parseAimlApiFamilyRestriction(response.status, text) ??
          parseAimlApiFamilyRestriction(response.status, errorMessage);
        if (familyRestriction) {
          const providerRequestId =
            providerJobId ??
            /request id(?:\s*:\s*|\s+)([\w-]{1,128})(?:\.|\s|$)/i.exec(
              errorMessage,
            )?.[1] ??
            null;
          const { hold, opened } = recordProviderFamilyHold(
            ApiProvider.AIMLAPI,
            providerModel,
            {
              until: Date.now() + PROVIDER_FAMILY_REPROBE_MS,
              familyLabel: familyRestriction.familyLabel,
              modelOnly: true,
              refusal: {
                status: response.status,
                statusText: response.statusText,
                body: text,
                contentType: response.headers.get("content-type"),
              },
            },
          );
          const evidence = {
            status: response.status,
            model: providerModel,
            family: hold.family,
            familyLabel: hold.familyLabel,
            heldProviderModel: hold.providerModel,
            heldUntil: new Date(hold.until).toISOString(),
            size: submittedSize,
            providerJobId,
            refusalKind: "accountPolicy",
            upstreamCostUsd: null,
            providerRequestId,
            hasReference: Boolean(inputMediaUrl),
            supplierAttempts: [receipt],
          };
          if (opened) {
            logger.error(
              "[AIMLAPI Images] Provider restricted image requests for the account",
              evidence,
            );
          } else {
            logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
              source: "provider-response",
              holdReason: "model-family-restricted",
              ...evidence,
            });
          }
          const refusal = markMediaFailureLogged(
            withRouteFailureSource(
              fail({
                message: t("post.errors.providerUsagePolicyRestricted"),
                errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
              }),
              "handler-result",
              AIMLAPI_IMAGE_ACCOUNT_POLICY,
              { model: providerModel, status: response.status },
            ),
          );
          markHttpRefusalReported(refusal);
          return refusal;
        }
        // A 400 refusal can arrive as plain text (no JSON body): the wording
        // still decides. An HTTP 200 needs the parsed body. Specific regexes
        // preserve refusalKind telemetry; any other 400/200 content-policy
        // wording falls back to the shared classifier so provider safety
        // refusals (e.g. Google Gemini, OpenAI, Seedream) are classified once
        // and never logged as provider errors.
        const matchedPolicyRefusal =
          response.status === 400 || (response.ok && data)
            ? AIMLAPI_POLICY_REFUSALS.find(({ pattern }) =>
                pattern.test(errorMessage.trim()),
              )?.kind
            : undefined;
        const refusalKind = inputModeration
          ? "inputModeration"
          : (matchedPolicyRefusal ??
            ((response.status === 400 || (response.ok && data)) &&
            moderationStage === undefined &&
            !errorMessage.trimStart().startsWith("{") &&
            !isAimlapiInvalidParameter(response.status, errorMessage) &&
            !isUndecodableImageReference(errorMessage) &&
            !isAimlapiStagingFailure(errorMessage) &&
            classifyImageProviderError(errorMessage) ===
              ImageProviderFailureKind.CONTENT_POLICY
              ? "contentPolicy"
              : undefined));
        if (refusalKind) {
          const providerRequestId =
            providerJobId ??
            /request id(?:\s*:\s*|\s+)([\w-]{1,128})(?:\.|\s|$)/i.exec(
              errorMessage,
            )?.[1] ??
            null;
          const refusalSpent = data?.meta?.usage?.usd_spent;
          const evidence = {
            status: response.status,
            model: providerModel,
            size: submittedSize,
            providerJobId,
            refusalKind,
            // AI/ML API's own charge for the refused call, when it reports
            // one (null: none reported); the user is never billed for it.
            upstreamCostUsd:
              typeof refusalSpent === "number" && Number.isFinite(refusalSpent)
                ? refusalSpent
                : null,
            ...(inputModeration && {
              moderationStage,
              errorCode: "moderation_blocked",
            }),
            providerRequestId,
            hasReference: Boolean(inputMediaUrl),
          };
          if (
            seedream &&
            (refusalKind === "usagePolicy" || refusalKind === "copyrightOutput")
          ) {
            logger.info(
              refusalKind === "copyrightOutput"
                ? OperationalOutcome.AIMLAPI_SEEDREAM_COPYRIGHT_REFUSED
                : OperationalOutcome.AIMLAPI_SEEDREAM_USAGE_POLICY_REFUSED,
            );
          }
          await aimlapiGuard.recordPolicyRefusal(
            safetyIdentifier,
            providerModel,
          );
          // The provider's content decision, answered with the localized
          // refusal and never billed: a handled outcome like OpenRouter's
          // "[OpenRouter Image] Request refused" and the unbilled chat
          // content-filter refusal, not a fault. The receipt (request id,
          // kind, reported spend) stays on the info record. Repeated
          // refusals end in an end-user block, which stays an error below.
          logger.info(
            OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
            evidence,
          );
          return success({
            imageUrl: "",
            // A refused call that AI/ML API still charged: the repository
            // stores it as absorbed cost (the user is never billed).
            upstreamCostUsd:
              typeof refusalSpent === "number" &&
              Number.isFinite(refusalSpent) &&
              refusalSpent > 0
                ? refusalSpent
                : undefined,
            providerJobId: providerRequestId ?? undefined,
            responseHeadersMs,
            firstBodyMs,
            refusal: {
              kind: "contentPolicy",
              message: t("post.errors.providerPromptRejected"),
            },
          });
        }
        if (response.ok && data) {
          logger.error("[AIMLAPI Images] No image URL in response", {
            model: providerModel,
            status: response.status,
            failureClass,
            providerJobId: providerJobId ?? null,
            error: errorMessage.slice(0, 300),
          });
          return markMediaFailureLogged(
            fail({
              message: t("post.errors.noImageUrl"),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
          );
        }
        const detail = `${errorMessage} (HTTP ${String(response.status)})`;
        const gatewayHtml =
          response.status >= 500 &&
          (/^text\/html(?:\s*;|$)/i.test(
            response.headers.get("content-type") ?? "",
          ) ||
            /^\s*<!doctype html\b/i.test(text));
        // providerJobId is the id AI/ML API support traces a failed job by.
        // Transient HTTP 500s happen on Nano Banana edits while surrounding
        // edits succeed; after the single retry above, log both job IDs.
        logger.error("[AIMLAPI Images] API error", {
          status: response.status,
          failureClass,
          error: gatewayHtml
            ? `Gateway returned HTML (HTTP ${String(response.status)})`
            : detail.slice(0, 300),
          model: providerModel,
          size: submittedSize,
          providerJobId: providerJobId ?? null,
          ...(previousFailure && {
            attempts: attempt + 1,
            previousStatus: previousFailure.status,
            previousProviderJobId: previousFailure.providerJobId,
          }),
          supplierAttempts: previousFailure
            ? [previousFailure, receipt]
            : [receipt],
          retryAfterMs: lastRetryAfterMs,
          hasReference: Boolean(inputMediaUrl),
          promptLength: prompt.length,
          gatewayHtml,
          retryAfterExceededBudget:
            retryAfterMs !== null && retryAfterMs > AIMLAPI_MAX_RETRY_AFTER_MS,
        });
        if (gatewayHtml) {
          return markMediaFailureLogged(
            fail({
              message: t("post.errors.externalServiceError", {
                message: `HTTP ${String(response.status)}`,
              }),
              errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
            }),
          );
        }
        if (
          response.status === 400 &&
          inputMediaUrl &&
          isUndecodableImageReference(errorMessage)
        ) {
          return fail({
            message: t("post.errors.referenceUnreadable", {
              model: "AI/ML API",
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
            expected: true,
          });
        }
        if (isAimlapiInvalidParameter(response.status, errorMessage)) {
          // An input the provider rejects as invalid: our localized words
          // for the user (the raw text stays in the error above), returned
          // as a validation result so no wrapper repeats the provider text.
          return fail({
            message: t("post.errors.providerRejectedInput", {
              status: String(response.status),
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        return markMediaFailureLogged(
          fail({
            message: t("post.errors.externalServiceError", { message: detail }),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        );
      }

      const spent = data.meta?.usage?.usd_spent;
      const upstreamCostUsd =
        typeof spent === "number" && Number.isFinite(spent) && spent >= 0
          ? spent
          : undefined;

      if (previousFailure) {
        logger.info(
          previousFailure.status >= 500 && previousFailure.status < 600
            ? "[AIMLAPI Images] Recovered after upstream HTTP 5xx"
            : "[AIMLAPI Images] Recovered after transient upstream error",
          {
            model: providerModel,
            size: submittedSize,
            previousStatus: previousFailure.status,
            previousProviderJobId: previousFailure.providerJobId,
            providerJobId: providerJobId ?? null,
            hasReference: Boolean(inputMediaUrl),
          },
        );
      }
      logger.debug("[AIMLAPI Images] Image generated", {
        providerJobId: providerJobId ?? null,
        upstreamCostUsd: upstreamCostUsd ?? null,
      });
      return success({
        imageUrl,
        upstreamCostUsd,
        providerJobId,
        providerEdgeId,
        providerResponseDate,
        submittedSize,
        responseHeadersMs,
        firstBodyMs,
      });
    }

    return fail({
      message: t("post.errors.externalServiceError", {
        message: "upstream request did not complete",
      }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  } catch (error) {
    const errorMessage = parseError(error).message;
    logger.error("[AIMLAPI Images] Request failed", {
      model: providerModel,
      failureClass: /ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(errorMessage)
        ? "dns"
        : /abort|timeout/i.test(errorMessage)
          ? "aborted"
          : "exception",
      error: errorMessage,
      ...(openRequest && {
        openRequest: {
          phase:
            openRequest.httpStatus === null ? "before-headers" : "during-body",
          elapsedMs: Math.round(performance.now() - openRequest.startedAtMs),
          attempt: openRequest.attempt,
          startedAt: openRequest.startedAt,
          httpStatus: openRequest.httpStatus,
          providerJobId: openRequest.providerJobId,
        },
      }),
    });
    return markMediaFailureLogged(
      fail({
        message: t("post.errors.requestFailed", { message: errorMessage }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
  }
}
