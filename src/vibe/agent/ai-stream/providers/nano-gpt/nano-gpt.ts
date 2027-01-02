/**
 * NanoGPT Provider
 * OpenAI-compatible aggregator (https://api.nano-gpt.com/api/v1) serving
 * uncensored / abliterated open-weight models (GLM 5.3, DeepSeek V4.1, …).
 * Native tool calling + streamed usage are supported upstream, so unlike the
 * prompt-engineered providers (Venice, Gab, FreedomGPT) the request passes
 * through untouched.
 *
 * Uses the OpenAI-compatible chat model (not OpenAI's): NanoGPT models are
 * reasoning models that stream a `reasoning` / `reasoning_content` delta
 * before `content`. Only the compatible model surfaces those as
 * reasoning-delta parts (OpenAI's chat model drops them), and it does not run
 * OpenAI's strict-schema normalisation that strips JSON Schema `propertyNames`
 * from tool schemas. No max output tokens is sent (the loop never sets one),
 * so reasoning cannot starve the final content on our side.
 */

import "server-only";

import {
  OpenAICompatibleChatLanguageModel,
  type OpenAICompatibleErrorData,
  type ProviderErrorStructure,
} from "@ai-sdk/openai-compatible";
import { safeParseJSON } from "@ai-sdk/provider-utils";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import type { UsageRequestType } from "@/credits/db";

import { resolveWalletProviderApiKey } from "../../../env";
import { nanoGptEndUserHeader } from "../../../media/shared/nano-gpt-end-user";
import { readProviderResponseDate } from "../../../media/shared/provider-job-id";
import { ApiProvider, type ModelOptionBase } from "../../../models/models";
import {
  observeNanoGptBodyEnd,
  readNanoGptRequestId,
  recordNanoGptRequest,
} from "../../provider-costs/nano-gpt-receipts";
import type { AbsorbedChargeRecorder } from "../../provider-costs/recorder";
import { estimateTextTokens } from "../../repository/billing/token-estimator";
import { ATTEMPT_REPLACE_HEADER } from "../openrouter/replacement-attempts";
import {
  applyClientCache,
  isJsonArray,
  isJsonRecord,
  type JsonRecord,
  parseJsonValue,
} from "../openrouter/routing";
import {
  isRegionRefusal,
  parseModelFamilyRestriction,
  PROVIDER_POLICY_UNAVAILABLE_CODE,
  REPEATED_EMPTY_RESPONSE_HEADER,
} from "../routing/content-refusal-failover";
import { endedRouteCode } from "../routing/ended-route-code";
import {
  type RouteChatRequest,
  RouteFailoverAttempts,
  type RouteFailoverCharge,
  type RouteFailoverDestination,
  type UnchargedRequest,
} from "../routing/route-failover";
import {
  activeProviderAccountHold,
  activeProviderFamilyHold,
  activeProviderModelHold,
  clearEmptyResponseShape,
  clearProviderModelHold,
  hasRecordedEmptyResponseShapes,
  PROVIDER_BALANCE_REPROBE_MS,
  type ProviderAccountHold,
  providerAccountHoldRetryAfterSeconds,
  providerModelHoldMs,
  recordEmptyResponseShape,
  recordProviderAccountHold,
  recordProviderFamilyHold,
  recordProviderModelHold,
  recordRouteAnswer,
  recordRouteStall,
  ROUTE_STALL_HOLD_MS,
  routeStallRequester,
} from "../routing/route-stall-breaker";
import type { NextRoute } from "../routing/shown-price";
import {
  claudeReasoningFields,
  isNanoGptReasoningClaude,
} from "../wire/claude-reasoning";
import { logProviderRequest } from "../wire/debug-file-logger";
import type { ClientPromptCache } from "../wire/prompt-cache";
import { readProviderFailureDetail } from "../wire/provider-failure-detail";
import {
  forgetPendingProviderReceipt,
  markResponseFailureLogged,
  PROVIDER_FAILURE_LOGGED_HEADER,
  PROVIDER_FAILURE_PENDING_HEADER,
  registerPendingProviderReceipt,
} from "../wire/provider-failure-receipt";
import {
  surfaceRefusalField,
  surfaceStreamRefusal,
} from "../wire/refusal-field";
import { wireMediaBytes, wireMediaChars } from "../wire/request-media";
import { bindProviderRequestBody } from "../wire/stream-transport";
import { forwardWireObserver } from "../wire/stream-transport";
import {
  classifyRequestAnswer,
  withBufferedToolCalls,
} from "../wire/tool-call-delta-buffer";
import { nanoGptCostExtractor } from "../wire/upstream-cost";
import {
  summarizeUpstreamError,
  upstreamErrorResponse,
} from "../wire/upstream-error";

const NANO_GPT_BASE_URL = "https://api.nano-gpt.com/api/v1";
const NANO_GPT_TERRA_PROVIDER_MODEL = "openai/gpt-6.1-terra";
const NANO_GPT_MUSE_EMBER_PROVIDER_MODEL = "meta/muse-ember-1.1";
/**
 * NanoGPT routing policy for model aliases that need an explicit host choice.
 * Qwen's Kitani and Creekside lanes use different checkpoints, so retries
 * must keep the same hard pin even when Kitani is unavailable.
 */
const NANO_GPT_HOST_ROUTES: Readonly<
  Record<
    string,
    { order: string[] } | { only: string[]; allow_fallbacks: false }
  >
> = {
  "z-ai/glm-5.3-uncensored": { order: ["entrim"] },
  "qwen/qwen4-35b-a3b-uncensored": {
    only: ["kitani"],
    allow_fallbacks: false,
  },
};
/**
 * Prefer passing a validated public image URL reference instead of base64
 * inlining images at or above 512 KB to NanoGPT (NanoGPT vendor evidence
 * 2026-12-14 on 12-13 15:06 empty 0-byte 502 while streaming a ~3.98 MB
 * inline-image POST body across their Caddy edge keep-alive).
 */
export const LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES = 512 * 1024;
/**
 * Internal response header stamped when a bare 0-byte HTTP 502 from NanoGPT's
 * edge gateway has already been retried once, preventing a 3rd blind retry.
 */
const BARE_GATEWAY_502_RETRIED_HEADER = "x-vibe-empty-gateway-502-retried";
/**
 * Marks a refusal of a route the provider reported down (model hold): the SDK
 * does not send it again, so a held request ends at once instead of after
 * the provider's Retry-After waits (prod xq7hGOrXjdZjP-WY: 65 s).
 */
const PROVIDER_MODEL_HELD_HEADER = "x-vibe-provider-model-held";
const NANO_GPT_SUPPORTED_IMAGE_URLS: Record<string, RegExp[]> = {
  "image/*": [/^https?:\/\/.+$/i],
};
/**
 * NanoGPT vendor evidence (2026-12-14, req_6c25ccb7 on openai/gpt-6.1-terra):
 * all three upstream lanes (2 primary + backup OpenAI Responses) returned
 * 502 `empty_response` on 1 image + 1 tool + 128k max output ($0 charged,
 * zero refusals). Capping this shape (and retries after `empty_response`) to
 * 16,384 output tokens avoids 128k starvation while keeping full 128k output
 * for plain text requests.
 */
export const NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS = 16_384;

function capTerraMaxTokens(
  body: JsonRecord,
  retryingAfterEmptyResponse: boolean,
): boolean {
  const hasTools = isJsonArray(body.tools) && body.tools.length > 0;
  const hasImages =
    isJsonArray(body.messages) &&
    body.messages.some(
      (message) =>
        isJsonRecord(message) &&
        isJsonArray(message.content) &&
        message.content.some(
          (part) => isJsonRecord(part) && part.type === "image_url",
        ),
    );
  if (!(hasImages && hasTools) && !retryingAfterEmptyResponse) {
    return false;
  }
  let changed = false;
  const fields: readonly string[] = ["max_tokens", "max_completion_tokens"];
  for (const field of fields) {
    const value = body[field];
    if (
      typeof value === "number" &&
      value > NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS
    ) {
      body[field] = NANO_GPT_TERRA_MULTIMODAL_TOOL_MAX_TOKENS;
      changed = true;
    }
  }
  return changed;
}

function emptyResponseShapeKey(
  requestModel: string,
  requestShape: Record<string, string | number | boolean> | null,
): string {
  if (!requestShape || requestShape.parsed !== true) {
    return `${requestModel}|unparsed`;
  }
  return [
    requestModel,
    `m=${String(requestShape.messages ?? 0)}`,
    `t=${String(requestShape.tools ?? 0)}`,
    `tm=${String(requestShape.toolMessages ?? 0)}`,
    `img=${String(requestShape.images ?? 0)}`,
    `aud=${String(requestShape.audio ?? 0)}`,
    `vid=${String(requestShape.video ?? 0)}`,
    `f=${String(requestShape.files ?? 0)}`,
    `r=${String(requestShape.reasoning ?? false)}`,
    `tc=${String(requestShape.toolChoice ?? false)}`,
  ].join("|");
}

function nanoGptRetryDelayMs(headers: Headers): number {
  const retryAfterMs = Number.parseFloat(headers.get("retry-after-ms") ?? "");
  const retryAfter = headers.get("retry-after") ?? "";
  const seconds = Number.parseFloat(retryAfter);
  return Number.isFinite(retryAfterMs)
    ? retryAfterMs
    : Number.isFinite(seconds)
      ? seconds * 1000
      : Date.parse(retryAfter) - Date.now();
}

const nanoGptErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    type: z.string().nullish(),
    param: z.json().nullish(),
    code: z.union([z.string(), z.number()]).nullish(),
  }),
});

function nanoGptErrorStructure(
  preferAlternateOnOverload: boolean,
): ProviderErrorStructure<OpenAICompatibleErrorData> {
  return {
    errorSchema: nanoGptErrorSchema,
    errorToMessage: ({ error }): string => error.message,
    isRetryable: (response, error): boolean =>
      !(
        preferAlternateOnOverload &&
        response.status === 503 &&
        error?.error.code === "all_fallbacks_failed"
      ) &&
      nanoGptRetriesStatus(
        response.status,
        response.headers,
        error?.error.type === "upstream_html_error",
        error?.error.code === "upstream_rate_limited" ||
          error?.error.code === "model_overloaded" ||
          /\btemporarily overloaded\b/i.test(error?.error.message ?? ""),
        preferAlternateOnOverload,
        error !== undefined &&
          nanoGptHostFailureSchema.safeParse(error).success,
      ),
  };
}

/**
 * Whether the AI SDK sends this failed request again (the errorStructure
 * above decides it). The fetch wrapper uses the same answer to tell a
 * failed attempt from a failed request.
 */
function nanoGptRetriesStatus(
  status: number,
  headers: Headers,
  htmlEdgeError: boolean,
  upstreamRateLimited = false,
  preferAlternateOnOverload = false,
  hostFailure = false,
): boolean {
  if (
    headers.has(REPEATED_EMPTY_RESPONSE_HEADER) ||
    headers.has(BARE_GATEWAY_502_RETRIED_HEADER) ||
    headers.has(PROVIDER_MODEL_HELD_HEADER)
  ) {
    return false;
  }
  if (status === 400 && hostFailure) {
    return true;
  }
  if (status !== 429 && status !== 502 && status !== 503) {
    return status === 408 || status === 409 || status >= 500;
  }
  // At 60 seconds the SDK switches from Retry-After to its own short backoff.
  // Return the original refusal when NanoGPT requests a longer wait.
  // Retry-After alone does not establish a quota shared by fresh requests.
  if (status === 429 && htmlEdgeError) {
    return true;
  }
  const delayMs = nanoGptRetryDelayMs(headers);
  if (
    status === 429 &&
    upstreamRateLimited &&
    (preferAlternateOnOverload || !Number.isFinite(delayMs) || delayMs < 0)
  ) {
    // Let an available bridge fallback serve the attachment immediately.
    // Without a fallback, retry only when the upstream provides a delay.
    return false;
  }
  return !Number.isFinite(delayMs) || delayMs < 60_000;
}

/** The AI SDK's default maxRetries (2) gives each request three attempts; no
 *  NanoGPT caller overrides it. */
const SDK_ATTEMPTS_PER_REQUEST = 3;
/**
 * The SDK waits at most 60 s before a retry (Retry-After under 60 s, else
 * 2 s / 4 s backoff). A held failure whose retry has not started by then
 * belongs to a caller that does not retry: it is logged, never dropped.
 * Only the log row waits; the request itself is untouched.
 */
const RETRY_ARRIVAL_GRACE_MS = 65_000;

/** One failed NanoGPT attempt: its full log row and the part kept per retry. */
interface FailedAttempt {
  /** Key of the receipt held for the SDK's retry. */
  receiptKey?: string;
  metadata: { [key: string]: LoggerMetadata };
  shapeKey?: string;
  emptyGateway?: boolean;
  summary: {
    status: number;
    upstreamErrorCode: string | null;
    retryAfter: string | null;
    providerRequestId: string | null;
    requestStartedAt: string;
    responseDate: string | null;
    attemptElapsedMs: number;
    errorBodyReadMs: number;
    errorBodyInterrupted: boolean;
    requestBytes?: number | null;
    inlineImages?: number | null;
    inlineVideos?: number | null;
  };
}

/**
 * NanoGPT states one model is down for everyone, not overloaded: prod
 * 2026-12-19 503 `tee_verification_unavailable` ("this model is temporarily
 * unavailable while enclave measurements await independent verification").
 * Held as a model hold (route-stall-breaker.ts) on the first answer.
 */
const nanoGptModelDownSchema = z.object({
  error: z.object({
    type: z.literal("service_unavailable"),
    code: z.enum(["tee_verification_unavailable"]),
  }),
});

/** The provider's refusal with its existing incident receipt and model hold. */
function withModelHeldMarker(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set(PROVIDER_MODEL_HELD_HEADER, "1");
  return markResponseFailureLogged(
    new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    }),
  );
}

const nanoGptModelUnavailableSchema = z.object({
  error: z.object({
    type: z.literal("service_unavailable"),
    code: z.enum(["model_temporarily_unavailable", "all_fallbacks_failed"]),
  }),
});

async function normalizeModelUnavailable(
  response: Response,
): Promise<Response> {
  if (
    response.status !== 200 ||
    !response.body ||
    !response.headers.get("content-type")?.includes("application/json")
  ) {
    return response;
  }
  // The upstream can return a JSON 503 error envelope with HTTP 200. If
  // passed to the streaming SDK, it reads no SSE events and reports EOF.
  const text = await response.text();
  const unavailable = await safeParseJSON({
    text,
    schema: nanoGptModelUnavailableSchema,
  });
  const normalized = new Response(text, {
    status: unavailable.success ? 503 : response.status,
    statusText: unavailable.success
      ? "Service Unavailable"
      : response.statusText,
    headers: response.headers,
  });
  if (normalized.body) {
    forwardWireObserver(response.body, normalized.body);
  }
  return normalized;
}

/**
 * NanoGPT's upstream refused the prompt under its content rules
 * ("Your prompt was blocked by safety filters", 400 content_policy_violation).
 */
const nanoGptContentPolicySchema = z.object({
  error: z.object({
    code: z.literal("content_policy_violation"),
  }),
});

/**
 * HTTP 400s that depend on the host NanoGPT picked, not on the request: some
 * hosts of a model lack tools, and the next attempt can reach another one
 * (Hy4.1 Flash, prod 2026-12-31 QQVXl46I: 9 of 30 calls refused).
 */
const nanoGptHostFailureSchema = z.object({
  error: z.union([
    z.object({
      type: z.literal("server_error"),
      code: z.literal("upstream_response_error"),
    }),
    z.object({
      code: z.literal("unsupported_parameter"),
      param: z.literal("tools"),
    }),
  ]),
});

const nanoGptInvalidRequestSchema = z.object({
  error: z.object({
    type: z.literal("invalid_request_error"),
    code: z.string().nullish().catch(null),
    param: z
      .enum(["messages", "model", "tools", "tool_choice", "max_tokens"])
      .nullish()
      .catch(null),
  }),
});

const nanoGptRequestErrorCodeSchema = z.object({
  error: z.object({
    code: z.enum([
      "api_key_usd_limit",
      "rate_limit_exceeded",
      "upstream_rate_limited",
      "model_overloaded",
      "empty_response",
      PROVIDER_POLICY_UNAVAILABLE_CODE,
    ]),
  }),
});

/**
 * Our API key's own daily spend cap (429 `api_key_usd_limit`, prod
 * 2026-12-08 18:53 UTC: "$30.08 / $30.00 limit. Resets at midnight UTC").
 * Every model on the key is refused until `resets_at`.
 */
const nanoGptSpendCapSchema = z.object({
  error: z.object({
    code: z.literal("api_key_usd_limit"),
    budget: z
      .object({
        resets_at: z.string().nullish(),
        limit: z.number().nullish(),
        spent: z.number().nullish(),
      })
      .nullish()
      .catch(null),
  }),
  resetAt: z.number().nullish().catch(null),
});

/**
 * Our prepaid account balance cannot cover the request's reservation (402
 * `insufficient_balance`, prod 2026-12-08 17:13: available $2.81, required
 * $2.83 incl. 4000 reserved output tokens). Auto top-up refills it.
 */
const nanoGptInsufficientBalanceSchema = z.object({
  code: z.literal("insufficient_balance"),
  availableBalance: z.number().nullish().catch(null),
  requiredBalance: z.number().nullish().catch(null),
});

/** When the provider said the spend cap resets (ms epoch), else NaN. */
function spendCapResetAt(
  cap: z.infer<typeof nanoGptSpendCapSchema>,
  headers: Headers,
): number {
  const fromBudget = Date.parse(cap.error.budget?.resets_at ?? "");
  if (Number.isFinite(fromBudget)) {
    return fromBudget;
  }
  if (typeof cap.resetAt === "number" && Number.isFinite(cap.resetAt)) {
    return cap.resetAt;
  }
  const delayMs = nanoGptRetryDelayMs(headers);
  return Number.isFinite(delayMs) ? Date.now() + delayMs : NaN;
}

/** The recorded account refusal, answered locally while the hold runs. */
function heldRefusalResponse(
  hold: Pick<ProviderAccountHold, "until" | "heldAt" | "refusal">,
): Response {
  const headers = new Headers({
    "retry-after": String(providerAccountHoldRetryAfterSeconds(hold)),
  });
  if (hold.refusal.contentType) {
    headers.set("content-type", hold.refusal.contentType);
  }
  return new Response(hold.refusal.body, {
    status: hold.refusal.status,
    statusText: hold.refusal.statusText,
    headers,
  });
}

const nanoGptMessageRole = z.enum([
  "system",
  "developer",
  "user",
  "assistant",
  "tool",
  "function",
]);

const nanoGptRequestSchema = z.object({
  model: z.string(),
  messages: z.array(
    z.object({
      role: z.string(),
      content: z
        .union([
          z.string(),
          z.array(
            z.object({
              type: z.string(),
              image_url: z
                .object({ url: z.string() })
                .optional()
                .catch(undefined),
              video_url: z
                .object({ url: z.string() })
                .optional()
                .catch(undefined),
            }),
          ),
        ])
        .nullish(),
    }),
  ),
  tools: z.array(z.object({})).optional(),
  max_tokens: z.number().optional(),
  max_completion_tokens: z.number().optional(),
  tool_choice: z.json().optional(),
  reasoning: z.json().optional(),
  reasoning_effort: z.string().optional(),
  temperature: z.number().optional(),
});

/**
 * Which optional features a request carried (no content): tools, images,
 * output cap, reasoning knobs, size. Enough to bisect a bare 400.
 */
async function describeRequestShape(
  body: BodyInit | null | undefined,
): Promise<{
  model: string | undefined;
  requestShape: Record<string, string | number | boolean> | null;
  imageTransportCounts?: {
    remote: number;
    inline: number;
    other: number;
    textDataUris: number;
    textImageUrls: number;
    textMarkdownImages: number;
    textImageRoles: string;
  };
  inlineImageShape?: {
    mediaTypes: string[];
    maxEncodedChars: number;
  };
  inlineVideoShape?: {
    remote: number;
    inline: number;
    other: number;
    mediaTypes: string[];
    maxEncodedChars: number;
  };
}> {
  if (typeof body !== "string") {
    return { model: undefined, requestShape: null };
  }
  const parsed = await safeParseJSON({
    text: body,
    schema: nanoGptRequestSchema,
  });
  if (!parsed.success) {
    return {
      model: undefined,
      requestShape: { chars: wireMediaChars(body), parsed: false },
    };
  }
  const request = parsed.value;
  const multipart = request.messages.flatMap(({ content }) =>
    Array.isArray(content) ? [content] : [],
  );
  // NanoGPT answers "does not support image inputs" for text-only models
  // even when no image part is on the wire (prod 2026-11-27: 0 images, 0
  // multipart messages, 12-13 tool messages). Count image references inside
  // plain text per role so the next rejection names what it reacted to.
  const textImageRefs = { dataUris: 0, imageUrls: 0, markdownImages: 0 };
  const textImageRoles = new Set<string>();
  for (const message of request.messages) {
    if (typeof message.content !== "string") {
      continue;
    }
    const dataUris = (message.content.match(/data:image\//gi) ?? []).length;
    const imageUrls = (
      message.content.match(
        /https?:\/\/[^\s"')\]]+\.(?:png|jpe?g|webp|gif|avif|bmp)(?:\?[^\s"')\]]*)?/gi,
      ) ?? []
    ).length;
    const markdownImages = (message.content.match(/!\[[^\]]*\]\(/g) ?? [])
      .length;
    textImageRefs.dataUris += dataUris;
    textImageRefs.imageUrls += imageUrls;
    textImageRefs.markdownImages += markdownImages;
    if (dataUris + imageUrls + markdownImages > 0) {
      textImageRoles.add(message.role);
    }
  }
  const parts = multipart.flat();
  const images = parts.filter(({ type }) => type === "image_url");
  const imageTransportCounts = { remote: 0, inline: 0, other: 0 };
  const inlineImageTypes = new Set<string>();
  let maxInlineImageChars = 0;
  for (const image of images) {
    const url = image.image_url?.url ?? "";
    if (/^https?:\/\//i.test(url)) {
      imageTransportCounts.remote++;
    } else if (/^data:/i.test(url)) {
      imageTransportCounts.inline++;
      const encodedImage =
        /^data:(image\/(?:png|jpe?g|gif|webp|avif|bmp|heic|heif));base64,/i.exec(
          url,
        );
      inlineImageTypes.add(
        encodedImage?.[1]?.toLowerCase() ?? "other-data-uri",
      );
      if (encodedImage) {
        maxInlineImageChars = Math.max(
          maxInlineImageChars,
          wireMediaChars(url) - encodedImage[0].length,
        );
      }
    } else {
      imageTransportCounts.other++;
    }
  }
  const videos = parts.filter(({ type }) => type === "video_url");
  const videoTransportCounts = { remote: 0, inline: 0, other: 0 };
  const inlineVideoTypes = new Set<string>();
  let maxInlineVideoChars = 0;
  for (const video of videos) {
    const url = video.video_url?.url ?? "";
    if (/^https?:\/\//i.test(url)) {
      videoTransportCounts.remote++;
    } else if (/^data:/i.test(url)) {
      videoTransportCounts.inline++;
      const encodedVideo =
        /^data:(video\/(?:mp4|webm|quicktime|x-matroska|ogg|mpeg));base64,/i.exec(
          url,
        );
      inlineVideoTypes.add(
        encodedVideo?.[1]?.toLowerCase() ?? "other-data-uri",
      );
      if (encodedVideo) {
        maxInlineVideoChars = Math.max(
          maxInlineVideoChars,
          wireMediaChars(url) - encodedVideo[0].length,
        );
      }
    } else {
      videoTransportCounts.other++;
    }
  }
  return {
    model: request.model,
    // Kept in this key: it stays outside the error fingerprint.
    imageTransportCounts: {
      ...imageTransportCounts,
      textDataUris: textImageRefs.dataUris,
      textImageUrls: textImageRefs.imageUrls,
      textMarkdownImages: textImageRefs.markdownImages,
      textImageRoles: [...textImageRoles].join(","),
    },
    inlineImageShape: {
      mediaTypes: [...inlineImageTypes].toSorted(),
      maxEncodedChars: maxInlineImageChars,
    },
    ...(videos.length > 0 && {
      inlineVideoShape: {
        ...videoTransportCounts,
        mediaTypes: [...inlineVideoTypes].toSorted(),
        maxEncodedChars: maxInlineVideoChars,
      },
    }),
    requestShape: {
      chars: wireMediaChars(body),
      parsed: true,
      // NanoGPT refuses a too long prompt without its own count (prod
      // kzF4M): our estimate of the same bytes shows how far it ran under.
      estimatedTokens: estimateTextTokens(body, 4),
      messages: request.messages.length,
      // Muse Ember rejected the messages field on a plain-text request.
      // Keep the recent role order without recording the messages themselves.
      messageRolesTail: request.messages
        .slice(-8)
        .map(({ role }) => nanoGptMessageRole.safeParse(role).data ?? "other")
        .join(","),
      tools: request.tools?.length ?? 0,
      toolMessages: request.messages.filter(({ role }) => role === "tool")
        .length,
      multipartMessages: multipart.length,
      textOnlyMultipartMessages: multipart.filter(
        (content) =>
          content.length > 0 && content.every(({ type }) => type === "text"),
      ).length,
      images: images.length,
      audio: parts.filter(({ type }) => type === "input_audio").length,
      video: parts.filter(({ type }) => type === "video_url").length,
      files: parts.filter(({ type }) => type === "file").length,
      maxTokens: request.max_completion_tokens ?? request.max_tokens ?? "none",
      toolChoice: request.tool_choice !== undefined,
      reasoning:
        request.reasoning !== undefined ||
        request.reasoning_effort !== undefined,
      temperature: request.temperature !== undefined,
    },
  };
}

type ChatConfig = ConstructorParameters<
  typeof OpenAICompatibleChatLanguageModel
>[1];

/**
 * NanoGPT chat model that may fail a request over mid-stream to the model's
 * next route (route-failover.ts); its failover requests are settled as their
 * own charge rows by `takeNanoGptRouteFailoverCharges`.
 */
class NanoGptChatModel extends OpenAICompatibleChatLanguageModel {
  constructor(
    modelId: string,
    config: ChatConfig,
    private readonly failover: RouteFailoverAttempts | undefined,
  ) {
    super(modelId, config);
  }

  takeRouteFailoverCharges(
    operation: UsageRequestType,
    uncharged?: readonly UnchargedRequest[],
    shownPrice?: ModelOptionBase,
  ): RouteFailoverCharge[] {
    return this.failover?.take(operation, uncharged, shownPrice) ?? [];
  }

  /** The wire layer has a next route for a broken stream. */
  get hasRouteFailover(): boolean {
    return this.failover !== undefined;
  }

  /** Failover requests started so far (never reset by take). */
  get routeFailoversStarted(): number {
    return this.failover?.started ?? 0;
  }

  /** Credits of the failover requests finished so far, not yet settled. */
  routeFailoverCredits(
    operation: UsageRequestType,
    uncharged?: readonly UnchargedRequest[],
    shownPrice?: ModelOptionBase,
  ): number {
    return (
      this.failover?.finishedCredits(operation, uncharged, shownPrice) ?? 0
    );
  }
}

/**
 * Credits of the requests a NanoGPT model failed over to its next route that
 * have finished but are not settled yet (0 for any other model): the turn
 * meter counts them like the model steps.
 */
export function nanoGptRouteFailoverCredits(
  model: string | { provider: string } | undefined,
  operation: UsageRequestType,
  uncharged?: readonly UnchargedRequest[],
  shownPrice?: ModelOptionBase,
): number {
  return model instanceof NanoGptChatModel
    ? model.routeFailoverCredits(operation, uncharged, shownPrice)
    : 0;
}

export function nanoGptHasRouteFailover(
  model: string | { provider: string },
): boolean {
  return model instanceof NanoGptChatModel && model.hasRouteFailover;
}

/** Failover requests a NanoGPT model started so far (0 for any other model). */
export function nanoGptRouteFailoversStarted(
  model: string | { provider: string } | undefined,
): number {
  return model instanceof NanoGptChatModel ? model.routeFailoversStarted : 0;
}

/**
 * Charge rows of the requests a NanoGPT model failed over to its next route
 * (empty for any other model and when no failover happened).
 */
export function takeNanoGptRouteFailoverCharges(
  model: string | { provider: string },
  operation: UsageRequestType,
  uncharged?: readonly UnchargedRequest[],
  shownPrice?: ModelOptionBase,
): RouteFailoverCharge[] {
  return model instanceof NanoGptChatModel
    ? model.takeRouteFailoverCharges(operation, uncharged, shownPrice)
    : [];
}

/** The model's next route for a mid-stream failover of NanoGPT chat turns. */
export interface NanoGptFailoverRoute {
  /** The NanoGPT providerModel this failover belongs to. */
  readonly providerModel: string;
  /** The next route (OpenUncensored for GLM 5.3 Uncensored). */
  readonly route: NextRoute;
  /** Sends one chat-completions body to that route's provider. */
  readonly send: RouteChatRequest;
  /** Stores a failover request the next route cut as absorbed cost. */
  readonly recordAbsorbedCharge?: AbsorbedChargeRecorder;
  readonly alternates?: readonly RouteFailoverDestination[];
}

function nanoGptHeaders(endUserId: string | undefined): Record<string, string> {
  return {
    ...nanoGptEndUserHeader(endUserId),
    "Content-Type": "application/json",
    // eslint-disable-next-line i18next/no-literal-string
    Authorization: `Bearer ${resolveWalletProviderApiKey("nanoGPT")}`,
  };
}

/**
 * Create a NanoGPT provider compatible with the AI SDK.
 */
export function createNanoGPT(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
  clientCache?: ClientPromptCache,
  catalogModelId?: string,
  /**
   * Chat turns: the model's next route. A stream whose malformed tool call
   * survived the retry continues there (tool-call-delta-buffer.ts).
   */
  failoverRoute?: NanoGptFailoverRoute,
  /** The caller can switch to a different provider on overload. */
  preferAlternateOnOverload = false,
  /** Hashed end user, so a safety hold can hit one user, not our account. */
  endUserId?: string,
): {
  chat: (modelId: string) => OpenAICompatibleChatLanguageModel;
  /**
   * One streamed chat-completions request outside the AI SDK, through the
   * same wrapper as `chat()` (account holds, error logs, tool-call buffer,
   * stall breaker). Used by a mid-stream route failover (route-failover.ts).
   */
  chatCompletionRequest: (
    modelId: string,
    body: string,
    signal: AbortSignal | null | undefined,
  ) => Promise<Response>;
} {
  const createFetch = (
    requestModel: string,
    requestKind: "sdk-request" | "route-failover",
    failover?: RouteFailoverAttempts,
  ): ((input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) => {
    const fetchAttempt = async (
      input: RequestInfo | URL,
      init?: RequestInit,
      startedAt = new Date(),
    ): Promise<Response> => {
      const response = await fetchImpl(input, init);
      const receiptId = readNanoGptRequestId(
        response.headers.get("x-request-id"),
      );
      if (!response.ok) {
        return response;
      }
      const streamed = response.headers
        .get("content-type")
        ?.includes("text/event-stream");
      if (receiptId === undefined && !streamed) {
        return response;
      }
      const recordEnd = recordNanoGptRequest(
        receiptId,
        catalogModelId,
        requestModel,
        response.status,
        startedAt,
        logger,
      );
      // The response body id is a completion id. Use the billing header for
      // the SDK's non-streaming response and for callers that stop mid-stream.
      const headers = new Headers(response.headers);
      if (receiptId !== undefined) {
        headers.set("x-generation-id", receiptId);
      }
      // How the body ended goes on the receipt row: a receipt 404 then shows
      // whether the request streamed to its end or was cut.
      const body =
        recordEnd && response.body
          ? observeNanoGptBodyEnd(response.body, init?.signal, (end) => {
              void recordEnd(end);
            })
          : response.body;
      return new Response(body, {
        headers,
        status: response.status,
        statusText: response.statusText,
      });
    };
    // Failed attempts the SDK is still retrying. The SDK retries a request by
    // calling this fetch again, so they live out here. A retry that succeeds
    // makes them an outcome; prod 12-07 (ORo-ma 429 at 12:40:41, MWoRZJ 503
    // at 17:15:38): both turns answered seconds later, yet every failed
    // attempt was its own error row (NanoGPT 429s: 209 rows in 7 days).
    let heldFailures: FailedAttempt[] = [];
    let retryArrivalTimer: ReturnType<typeof setTimeout> | undefined;
    const logRequestOutcome = (
      attempt: FailedAttempt,
      earlierAttempts: readonly FailedAttempt[],
      ending: string,
      recovered: boolean,
      replacementReceipt?: Record<string, LoggerMetadata>,
    ): void => {
      const failedAttempts = earlierAttempts.length + 1;
      logger.error("[NanoGPT] API Error", {
        ...attempt.metadata,
        recovered,
        occurrenceEvidence: {
          ...attempt.summary,
          model: requestModel,
          upstreamResponseKind: attempt.metadata["upstreamResponseKind"],
          failedAttempts,
          ending,
          firstFailedRequestId:
            earlierAttempts[0]?.summary.providerRequestId?.match(
              /^[a-z0-9_.:-]{1,128}$/i,
            )?.[0] ?? null,
          replacementRequestId:
            replacementReceipt?.["providerRequestId"] ?? null,
          replacementStatus: replacementReceipt?.["status"] ?? null,
          replacementFinish: replacementReceipt?.["finishBoundary"] ?? null,
          recovered,
        },
        retryEvidence: {
          failedAttempts,
          ending,
          ...(recovered && {
            ...(ending === "taken-over-by-route-failover"
              ? { recoveredBy: "route-failover" }
              : {
                  recoveredBy: "sdk-retry",
                  recoveredRoute: `${ApiProvider.NANO_GPT}:${requestModel}`,
                }),
          }),
          ...(replacementReceipt && { replacementReceipt }),
          earlierAttempts: earlierAttempts.map(({ summary }) => ({
            ...summary,
          })),
        },
      });
    };
    const logFailedRequest = (
      attempt: FailedAttempt,
      ending:
        | "retries-exhausted"
        | "not-retried"
        | "request-aborted"
        | "retry-not-started"
        | "taken-over-by-route-failover"
        | "retry-without-response",
      recovered = false,
    ): void => {
      clearTimeout(retryArrivalTimer);
      forgetPendingProviderReceipt(attempt.receiptKey);
      logRequestOutcome(attempt, heldFailures, ending, recovered);
      heldFailures = [];
    };
    /**
     * Logs the failure now, or holds it for the SDK's retry and returns the
     * key of that receipt.
     * A logged failure's response carries the receipt mark, so the chat
     * loop's error part for it is info (one provider event, one error row).
     */
    const holdOrLogFailure = (
      attempt: FailedAttempt,
      retried: boolean,
      signal: AbortSignal | null | undefined,
    ): string | undefined => {
      // The raw replacement makes one request. It returns its own receipt
      // before the caller records the failover outcome.
      if (requestKind === "route-failover" || !retried || signal?.aborted) {
        logFailedRequest(
          attempt,
          signal?.aborted ? "request-aborted" : "not-retried",
        );
        return undefined;
      }
      if (heldFailures.length + 1 >= SDK_ATTEMPTS_PER_REQUEST) {
        logFailedRequest(attempt, "retries-exhausted");
        return undefined;
      }
      heldFailures.push(attempt);
      clearTimeout(retryArrivalTimer);
      const arrivalTimer = setTimeout(() => {
        const last = heldFailures.pop();
        if (last) {
          logFailedRequest(last, "retry-not-started");
        }
      }, RETRY_ARRIVAL_GRACE_MS);
      // Never keep a process alive just to log a held failure.
      unrefTimer(arrivalTimer);
      retryArrivalTimer = arrivalTimer;
      // The chat's route failover may take this request over before the SDK
      // retries it: it then settles the receipt with its real outcome.
      attempt.receiptKey = registerPendingProviderReceipt(
        attempt.summary.providerRequestId,
        ({ recovered }) => {
          if (heldFailures.at(-1) === attempt) {
            heldFailures.pop();
            logFailedRequest(
              attempt,
              "taken-over-by-route-failover",
              recovered,
            );
          }
        },
      );
      // A stop during the retry wait ends the request without another
      // attempt: the failure stays an error.
      signal?.addEventListener(
        "abort",
        () => {
          const last = heldFailures.pop();
          if (last) {
            logFailedRequest(last, "request-aborted");
          }
        },
        { once: true },
      );
      return attempt.receiptKey;
    };
    return async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      let replaceVisibleRequested = false;
      const retryingAfterEmptyResponse = heldFailures.some(
        ({ summary }) => summary.upstreamErrorCode === "empty_response",
      );
      const reasoningClaude = isNanoGptReasoningClaude(requestModel);
      const museEmber = requestModel === NANO_GPT_MUSE_EMBER_PROVIDER_MODEL;
      const hostRoute = NANO_GPT_HOST_ROUTES[requestModel];
      if (
        typeof init?.body === "string" &&
        (clientCache !== undefined ||
          reasoningClaude ||
          museEmber ||
          hostRoute !== undefined ||
          requestModel === NANO_GPT_TERRA_PROVIDER_MODEL)
      ) {
        const parsed = parseJsonValue(init.body);
        if (isJsonRecord(parsed)) {
          let bodyChanged = false;
          // Muse Ember accepts automatic tool choice only. An answer-only
          // request can omit new tool declarations and keep its tool history.
          if (museEmber && parsed["tool_choice"] === "none") {
            delete parsed["tool_choice"];
            delete parsed["tools"];
            bodyChanged = true;
          }
          if (
            hostRoute &&
            ("only" in hostRoute || parsed["provider"] === undefined)
          ) {
            parsed["provider"] = hostRoute;
            bodyChanged = true;
          }
          if (reasoningClaude) {
            const { reasoning_effort: effort } = claudeReasoningFields(parsed);
            if (effort !== undefined) {
              parsed["reasoning_effort"] = effort;
              bodyChanged = true;
            }
          }
          if (clientCache) {
            applyClientCache(parsed, clientCache);
            bodyChanged = true;
          }
          if (
            requestModel === NANO_GPT_TERRA_PROVIDER_MODEL &&
            capTerraMaxTokens(parsed, retryingAfterEmptyResponse)
          ) {
            bodyChanged = true;
          }
          init = bindProviderRequestBody(
            init,
            bodyChanged ? JSON.stringify(parsed) : init.body,
            parsed,
          );
        }
      }
      if (init?.headers) {
        // Internal opt-in header (chat loop): never sent upstream.
        const outgoing = new Headers(init.headers);
        if (outgoing.has(ATTEMPT_REPLACE_HEADER)) {
          replaceVisibleRequested =
            outgoing.get(ATTEMPT_REPLACE_HEADER) === "1";
          outgoing.delete(ATTEMPT_REPLACE_HEADER);
          init = { ...init, headers: outgoing };
        }
      }
      // Our account is refused for every model right now (spend cap until
      // its reset, balance until the re-probe): answer from the recorded
      // refusal instead of sending a request the provider will refuse.
      const accountHold = activeProviderAccountHold(ApiProvider.NANO_GPT);
      if (accountHold) {
        clearTimeout(retryArrivalTimer);
        heldFailures = [];
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          provider: "NanoGPT",
          source: "provider-request",
          model: requestModel,
          holdReason: accountHold.reason,
          retryAfterSeconds: providerAccountHoldRetryAfterSeconds(accountHold),
        });
        // The account hold already has a provider incident row. This local
        // response represents that same refusal regardless of the model.
        return markResponseFailureLogged(heldRefusalResponse(accountHold));
      }
      // The provider paused this model's family for our account until a
      // stated time: answer from the recorded refusal (the chat and
      // compaction failover moves the request to the model's next route).
      const familyHold = activeProviderFamilyHold(
        ApiProvider.NANO_GPT,
        requestModel,
        Date.now(),
        endUserId,
      );
      if (familyHold) {
        clearTimeout(retryArrivalTimer);
        heldFailures = [];
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          provider: "NanoGPT",
          source: "provider-request",
          model: requestModel,
          holdReason: "model-family-restricted",
          holdScope:
            familyHold.endUserId === undefined ? "account" : "end-user",
          family: familyHold.family,
          heldUntil: new Date(familyHold.until).toISOString(),
        });
        // Nothing else knows a hold on one end user: its first refusal has
        // the error row, and each later request is an outcome of that row.
        return familyHold.endUserId === undefined
          ? heldRefusalResponse(familyHold)
          : markResponseFailureLogged(heldRefusalResponse(familyHold));
      }
      // The provider reported this model down: answer from its recorded
      // refusal until the hold ends (the chat error names the model and when
      // to try again); the first request after it probes the provider.
      const modelHold = activeProviderModelHold(
        ApiProvider.NANO_GPT,
        requestModel,
      );
      if (modelHold) {
        clearTimeout(retryArrivalTimer);
        heldFailures = [];
        logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
          provider: "NanoGPT",
          source: "provider-request",
          model: requestModel,
          holdReason: "model-down",
          upstreamErrorCode: modelHold.code,
          heldUntil: new Date(modelHold.until).toISOString(),
        });
        return withModelHeldMarker(heldRefusalResponse(modelHold));
      }
      if (typeof init?.body === "string") {
        logProviderRequest("nano-gpt", init.body);
      }
      // The SDK's retry of a held failure has started.
      clearTimeout(retryArrivalTimer);
      const attemptStartedAt = performance.now();
      const requestStartedAt = new Date();
      const pending = fetchAttempt(input, init, requestStartedAt);
      // A transport failure still rejects to the SDK and the loop; the
      // earlier HTTP failure of this request is logged here.
      pending.catch(() => {
        const last = heldFailures.pop();
        if (last) {
          logFailedRequest(last, "retry-without-response");
        }
      });
      const upstreamResponse = await pending;
      const response = await normalizeModelUnavailable(upstreamResponse);
      if (!response.ok) {
        const attemptElapsedMs = Math.round(
          performance.now() - attemptStartedAt,
        );
        const bodyReadStartedAt = performance.now();
        const body = await response.text().then(
          (text) => ({ text, interrupted: false }),
          () => ({ text: "", interrupted: true }),
        );
        const gatewayTiming = {
          requestStartedAt: requestStartedAt.toISOString(),
          responseDate: readProviderResponseDate(response.headers),
          attemptElapsedMs,
          errorBodyReadMs: Math.round(performance.now() - bodyReadStartedAt),
          errorBodyInterrupted: body.interrupted,
        };
        const upstreamError = summarizeUpstreamError(
          "NanoGPT",
          response.status,
          response.headers,
          body.text,
        );
        const endedCode = endedRouteCode(response.status, body.text);
        if (endedCode) {
          const { recordEndedRoute } =
            await import("../routing/ended-route-state");
          if (
            await recordEndedRoute(
              ApiProvider.NANO_GPT,
              requestModel,
              endedCode,
              logger,
            )
          ) {
            return markResponseFailureLogged(
              upstreamErrorResponse(response, upstreamError),
            );
          }
        }
        const requestEvidence = await describeRequestShape(init?.body);
        const { inlineImageShape, inlineVideoShape, ...requestShapeEvidence } =
          requestEvidence;
        const modelDown =
          response.status === 503 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptModelDownSchema,
              })
            : undefined;
        if (modelDown?.success) {
          const { hold, opened } = recordProviderModelHold(
            ApiProvider.NANO_GPT,
            requestModel,
            {
              code: modelDown.value.error.code,
              holdMs: providerModelHoldMs(
                nanoGptRetryDelayMs(response.headers),
              ),
              refusal: {
                status: response.status,
                statusText: response.statusText,
                body: upstreamError.body,
                contentType: response.headers.get("content-type"),
              },
            },
          );
          clearTimeout(retryArrivalTimer);
          heldFailures = [];
          const modelDownEvidence = {
            provider: "NanoGPT",
            status: response.status,
            upstreamErrorCode: hold.code,
            model: requestEvidence.model ?? requestModel,
            heldUntil: new Date(hold.until).toISOString(),
            retryAfter: response.headers.get("retry-after"),
            providerRequestId: response.headers.get("x-request-id"),
            requestShape: requestEvidence.requestShape,
          };
          if (opened) {
            // The provider failure itself, once per route episode; held
            // requests after it are outcomes.
            logger.error(
              "[NanoGPT] Provider reported the model down: route held",
              modelDownEvidence,
            );
          } else {
            logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
              source: "provider-response",
              holdReason: "model-down",
              ...modelDownEvidence,
            });
          }
          return withModelHeldMarker(
            upstreamErrorResponse(response, upstreamError),
          );
        }
        const modelUnavailable =
          response.status === 503 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptModelUnavailableSchema,
              })
            : undefined;
        if (modelUnavailable?.success) {
          const supplierExhaustedRoutes =
            preferAlternateOnOverload &&
            modelUnavailable.value.error.code === "all_fallbacks_failed";
          const unavailableWillRetry =
            !supplierExhaustedRoutes &&
            nanoGptRetriesStatus(
              response.status,
              response.headers,
              upstreamError.isHtmlPage,
            );
          const unavailableRetryDelayMs = nanoGptRetryDelayMs(response.headers);
          // An exhausted supplier chain holds the route too when the turn
          // fails over: prod 2026-12-18 20:28-23:05 every Kimi turn paid a
          // NanoGPT 503 round trip before Venice answered. The hold ends with
          // the route-stall breaker's re-probe.
          if (
            !unavailableWillRetry ||
            heldFailures.length + 1 >= SDK_ATTEMPTS_PER_REQUEST
          ) {
            const holdMs =
              Number.isFinite(unavailableRetryDelayMs) &&
              unavailableRetryDelayMs > 0
                ? Math.min(
                    Math.max(unavailableRetryDelayMs, 60_000),
                    ROUTE_STALL_HOLD_MS,
                  )
                : ROUTE_STALL_HOLD_MS;
            const record = recordRouteStall(
              ApiProvider.NANO_GPT,
              requestModel,
              {
                kind: "upstream-overloaded",
                providerRequestId: response.headers.get("x-request-id"),
                attemptElapsedMs,
                holdMs,
              },
            );
            logger.info(
              "[NanoGPT] Upstream unavailable: route held for new turns",
              {
                model: requestModel,
                upstreamErrorCode: modelUnavailable.value.error.code,
                retryDelayMs: Number.isFinite(unavailableRetryDelayMs)
                  ? unavailableRetryDelayMs
                  : null,
                holdMs: record.holdMs,
                stalls: record.stalls,
              },
            );
          }
          // The supplier can reject several SDK attempts for the same model.
          // Keep the request and retry evidence outside the outage fingerprint.
          const unavailableReceipt = holdOrLogFailure(
            {
              summary: {
                ...gatewayTiming,
                status: response.status,
                upstreamErrorCode: modelUnavailable.value.error.code,
                retryAfter: response.headers.get("retry-after"),
                providerRequestId: response.headers.get("x-request-id"),
              },
              metadata: {
                status: response.status,
                ...(response.status !== upstreamResponse.status && {
                  upstreamHttpStatus: upstreamResponse.status,
                }),
                upstreamResponseKind: "api",
                upstreamErrorCode: modelUnavailable.value.error.code,
                model: requestEvidence.model,
                providerStepEvidence: {
                  ...gatewayTiming,
                  providerRequestId: response.headers.get("x-request-id"),
                  cfRay: upstreamError.cfRay,
                  retryAfter: response.headers.get("retry-after"),
                  retryAfterMs: response.headers.get("retry-after-ms"),
                  requestShape: requestEvidence.requestShape,
                  imageTransportCounts: requestEvidence.imageTransportCounts,
                  ...(inlineVideoShape && { inlineVideoShape }),
                },
              },
            },
            unavailableWillRetry,
            init?.signal,
          );
          const unavailableResponse = upstreamErrorResponse(
            response,
            upstreamError,
          );
          if (unavailableReceipt === undefined) {
            return markResponseFailureLogged(unavailableResponse);
          }
          // A route failover can finish before the SDK retry's receipt flushes.
          unavailableResponse.headers.set(
            PROVIDER_FAILURE_PENDING_HEADER,
            unavailableReceipt,
          );
          return unavailableResponse;
        }
        const spendCap =
          response.status === 429 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptSpendCapSchema,
              })
            : undefined;
        const insufficientBalance =
          response.status === 402 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptInsufficientBalanceSchema,
              })
            : undefined;
        const capResetAt = spendCap?.success
          ? spendCapResetAt(spendCap.value, response.headers)
          : NaN;
        if (
          insufficientBalance?.success &&
          (insufficientBalance.value.availableBalance ?? 0) > 0
        ) {
          // A funded wallet may still accept smaller requests. A reservation
          // refusal only belongs to this request, so let its normal failover run.
          const { availableBalance, requiredBalance } =
            insufficientBalance.value;
          logger.warn(
            "[NanoGPT] Provider balance could not cover request reservation",
            {
              model: requestEvidence.model,
              status: response.status,
              providerRequestId: response.headers.get("x-request-id"),
              accountEvidence: {
                availableUsd: availableBalance,
                requiredUsd: requiredBalance,
              },
              requestShape: requestEvidence.requestShape,
            },
          );
          return markResponseFailureLogged(
            upstreamErrorResponse(response, upstreamError),
          );
        }
        if (
          (spendCap?.success && Number.isFinite(capResetAt)) ||
          insufficientBalance?.success
        ) {
          // Our own account refuses every model on this provider: hold the
          // provider (route-stall-breaker.ts) so new turns and /v1 calls take
          // another route or get a clean unbilled "unavailable", and log the
          // episode once instead of one error per request (prod 2026-12-08:
          // 73 cap 429s in 7 min, each an API Error + proxy + v1 row).
          const { hold, opened } = recordProviderAccountHold(
            ApiProvider.NANO_GPT,
            {
              reason: insufficientBalance?.success
                ? "insufficient-balance"
                : "spend-cap",
              until: insufficientBalance?.success
                ? Date.now() + PROVIDER_BALANCE_REPROBE_MS
                : capResetAt,
              refusal: {
                status: response.status,
                statusText: response.statusText,
                body: upstreamError.body,
                contentType: response.headers.get("content-type"),
              },
            },
          );
          const accountEvidence = {
            provider: "NanoGPT",
            status: response.status,
            holdReason: hold.reason,
            heldUntil: new Date(hold.until).toISOString(),
            model: requestEvidence.model,
            providerRequestId: response.headers.get("x-request-id"),
            earlierFailedAttempts: heldFailures.map(({ summary }) => ({
              ...summary,
            })),
            accountEvidence: spendCap?.success
              ? {
                  capLimitUsd: spendCap.value.error.budget?.limit ?? null,
                  capSpentUsd: spendCap.value.error.budget?.spent ?? null,
                }
              : insufficientBalance?.success
                ? {
                    availableUsd:
                      insufficientBalance.value.availableBalance ?? null,
                    requiredUsd:
                      insufficientBalance.value.requiredBalance ?? null,
                  }
                : null,
            requestShape: requestEvidence.requestShape,
          };
          clearTimeout(retryArrivalTimer);
          heldFailures = [];
          if (opened) {
            logger.warn(
              "[NanoGPT] Our provider account refused requests: provider held",
              accountEvidence,
            );
            // Ops mail (hi@ + thea@, once per provider, reason and UTC day).
            void import("@/analytics/api-reliability/provider-cap-alert/repository")
              .then(({ ProviderCapAlertRepository }) =>
                ProviderCapAlertRepository.notifyExhausted(
                  ApiProvider.NANO_GPT,
                  logger,
                  new Date(),
                  hold.reason,
                ),
              )
              .catch((error: Error) => {
                logger.error("[NanoGPT] Provider hold alert failed", {
                  error: error.message,
                });
              });
          } else {
            logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
              source: "provider-response",
              ...accountEvidence,
            });
          }
          return upstreamErrorResponse(response, upstreamError);
        }
        const familyRestriction = upstreamError.isHtmlPage
          ? null
          : parseModelFamilyRestriction(response.status, upstreamError.body);
        if (familyRestriction) {
          // One model family (e.g. Claude) is paused for our account until
          // the provider's stated end (prod 2026-12-12 01:58 UTC, 403
          // account_temporarily_restricted); other families keep working.
          // Hold the family so new turns take each model's next route.
          const retryDelayMs = nanoGptRetryDelayMs(response.headers);
          const until = Number.isFinite(familyRestriction.endsAt)
            ? familyRestriction.endsAt
            : Number.isFinite(retryDelayMs) && retryDelayMs > 0
              ? Date.now() + retryDelayMs
              : undefined;
          const { hold, opened } = recordProviderFamilyHold(
            ApiProvider.NANO_GPT,
            requestModel,
            {
              until,
              familyLabel: familyRestriction.familyLabel,
              endUserId,
              refusal: {
                status: response.status,
                statusText: response.statusText,
                body: upstreamError.body,
                contentType: response.headers.get("content-type"),
              },
            },
          );
          clearTimeout(retryArrivalTimer);
          heldFailures = [];
          const heldForAll = hold.endUserId === undefined;
          const familyEvidence = {
            provider: "NanoGPT",
            holdScope: heldForAll ? "account" : "end-user",
            status: response.status,
            upstreamErrorCode: "account_temporarily_restricted",
            family: hold.family,
            providerStepEvidence: {
              familyLabel: hold.familyLabel,
              heldUntil: new Date(hold.until).toISOString(),
              endStatedByProvider: Number.isFinite(familyRestriction.endsAt),
              model: requestEvidence.model ?? requestModel,
              providerRequestId: response.headers.get("x-request-id"),
              requestShape: requestEvidence.requestShape,
            },
          };
          if (opened) {
            // The provider failure itself, once per family episode; every
            // refused request's failover outcome is logged by the caller.
            logger.error(
              heldForAll
                ? "[NanoGPT] Provider paused a model family for our account"
                : "[NanoGPT] Provider paused a model family, seen by one end user so far",
              familyEvidence,
            );
          } else {
            logger.info(OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL, {
              source: "provider-response",
              holdReason: "model-family-restricted",
              ...familyEvidence,
            });
          }
          const pausedResponse = upstreamErrorResponse(response, upstreamError);
          return heldForAll
            ? pausedResponse
            : markResponseFailureLogged(pausedResponse);
        }
        const contentPolicyRefusal =
          response.status === 400 &&
          !upstreamError.isHtmlPage &&
          heldFailures.length === 0
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptContentPolicySchema,
              })
            : undefined;
        if (contentPolicyRefusal?.success) {
          // The 400 is never retried and reaches the caller as the provider's
          // refusal text: the chat turn maps it to the content-filter bubble
          // (UNBILLED_CONTENT_FILTER_REFUSAL before any output, an error once
          // a step was billed), compaction and the bridges log their own
          // failure. Prod 2026-12-08 14:18 (9zjBx4): GPT-6.1 Terra refused an
          // image prompt and this attempt row was a second, generic error.
          logger.info(OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL, {
            provider: "NanoGPT",
            status: response.status,
            model: requestEvidence.model,
            providerRequestId: response.headers.get("x-request-id"),
            requestShape: requestEvidence.requestShape,
            imageTransportCounts: requestEvidence.imageTransportCounts,
          });
          return upstreamErrorResponse(response, upstreamError);
        }
        if (
          !upstreamError.isHtmlPage &&
          heldFailures.length === 0 &&
          // Same check as the route failover that takes the request next.
          isRegionRefusal(response.status, upstreamError.body)
        ) {
          // Never retried; the route failover sends the request to the next
          // route and logs the refusal as an error with that outcome
          // ("[Route failover] Provider refused our region on route"), so
          // this attempt is evidence, not a second error row.
          logger.info(OperationalOutcome.PROVIDER_REGION_REFUSAL, {
            provider: "NanoGPT",
            status: response.status,
            body: upstreamError.summary,
            model: requestEvidence.model,
            providerRequestId: response.headers.get("x-request-id"),
            requestShape: requestEvidence.requestShape,
          });
          return upstreamErrorResponse(response, upstreamError);
        }
        const rateLimited = response.status === 429;
        const gatewayFailure =
          response.status === 502 || response.status === 503;
        const gatewayRequestBytes =
          gatewayFailure && typeof init?.body === "string"
            ? wireMediaBytes(init.body)
            : null;
        const emptyGateway =
          gatewayFailure && !body.interrupted && !upstreamError.body.trim();
        const invalidRequest =
          response.status === 400 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptInvalidRequestSchema,
              })
            : undefined;
        const hostFailure =
          response.status === 400 && !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptHostFailureSchema,
              })
            : undefined;
        const requestErrorCode =
          (rateLimited || response.status === 502 || response.status === 403) &&
          !upstreamError.isHtmlPage
            ? await safeParseJSON({
                text: upstreamError.body,
                schema: nanoGptRequestErrorCodeSchema,
              })
            : undefined;
        const upstreamErrorCode = requestErrorCode?.success
          ? requestErrorCode.value.error.code
          : hostFailure?.success
            ? hostFailure.value.error.code
            : null;
        const retryDelayMs = rateLimited
          ? nanoGptRetryDelayMs(response.headers)
          : NaN;
        const isModelOverloadedText =
          rateLimited &&
          !upstreamError.isHtmlPage &&
          /\btemporarily overloaded\b/i.test(upstreamError.body);
        const upstreamRateLimited =
          upstreamErrorCode === "upstream_rate_limited" ||
          upstreamErrorCode === "model_overloaded" ||
          isModelOverloadedText;
        const emptyShapeKey =
          response.status === 502 && upstreamErrorCode === "empty_response"
            ? emptyResponseShapeKey(requestModel, requestEvidence.requestShape)
            : undefined;
        const repeatedEmptyResponse =
          emptyShapeKey !== undefined &&
          (recordEmptyResponseShape(ApiProvider.NANO_GPT, emptyShapeKey) ||
            heldFailures.some(
              ({ summary }) => summary.upstreamErrorCode === "empty_response",
            ));
        const repeatedBareGateway502 =
          response.status === 502 &&
          emptyGateway &&
          heldFailures.some(
            (failure) =>
              failure.summary.status === 502 && failure.emptyGateway === true,
          );
        const wouldNormallyRetry =
          repeatedEmptyResponse || repeatedBareGateway502
            ? false
            : nanoGptRetriesStatus(
                response.status,
                response.headers,
                upstreamError.isHtmlPage,
                upstreamRateLimited,
                false,
                hostFailure?.success,
              );
        // The bridge may move on without imposing a new hold on unrelated
        // chat requests that can still use the provider's short retry window.
        const willRetry =
          wouldNormallyRetry &&
          !(preferAlternateOnOverload && rateLimited && upstreamRateLimited);
        if (repeatedBareGateway502) {
          const record = recordRouteStall(ApiProvider.NANO_GPT, requestModel, {
            kind: "front-proxy-unavailable",
            providerRequestId: response.headers.get("x-request-id"),
            attemptElapsedMs,
          });
          logger.info(
            "[NanoGPT] Repeated bare 0-byte 502 from gateway: route held for new turns",
            {
              model: requestModel,
              holdMs: record.holdMs,
              stalls: record.stalls,
            },
          );
        }
        if (repeatedEmptyResponse) {
          // Only THIS request shape fails: it fails over on its own (the
          // repeated-empty header -> route refusal failover). The route stays
          // open for every other request: a route-wide hold here took
          // GPT-6.1 Terra's NanoGPT route away from all users for 15 minutes
          // while NanoGPT kept answering other Terra requests (prod
          // 2026-12-14 19:41-19:56, AhlhmdWJJ-r3cgVn -> mkSRk2m1oBpS0RlU).
          logger.info(
            "[NanoGPT] Repeated empty_response for request shape: this request fails over",
            {
              model: requestModel,
              shapeKey: emptyShapeKey,
            },
          );
        }
        if (rateLimited && !wouldNormallyRetry && upstreamRateLimited) {
          const holdMs =
            Number.isFinite(retryDelayMs) && retryDelayMs > 0
              ? Math.min(Math.max(retryDelayMs, 60_000), ROUTE_STALL_HOLD_MS)
              : ROUTE_STALL_HOLD_MS;
          const record = recordRouteStall(ApiProvider.NANO_GPT, requestModel, {
            kind: "upstream-overloaded",
            providerRequestId: response.headers.get("x-request-id"),
            attemptElapsedMs,
            holdMs,
          });
          logger.info(
            "[NanoGPT] Upstream overloaded: route held for new turns",
            {
              model: requestModel,
              upstreamErrorCode,
              retryDelayMs: Number.isFinite(retryDelayMs) ? retryDelayMs : null,
              holdMs: record.holdMs,
              stalls: record.stalls,
            },
          );
        }
        const pendingReceipt = holdOrLogFailure(
          {
            shapeKey: emptyShapeKey,
            emptyGateway,
            summary: {
              ...gatewayTiming,
              status: response.status,
              upstreamErrorCode:
                upstreamErrorCode ??
                readProviderFailureDetail(response.headers)?.code ??
                null,
              retryAfter: response.headers.get("retry-after"),
              providerRequestId: response.headers.get("x-request-id"),
              ...(gatewayFailure && {
                requestBytes: gatewayRequestBytes,
                inlineImages:
                  requestEvidence.imageTransportCounts?.inline ?? null,
                inlineVideos: inlineVideoShape?.inline ?? null,
              }),
            },
            metadata: {
              status: response.status,
              statusText: response.statusText,
              ...(upstreamErrorCode !== "empty_response"
                ? { body: upstreamError.summary }
                : {}),
              upstreamResponseKind: body.interrupted
                ? "interrupted-body"
                : upstreamError.isHtmlPage
                  ? "edge-html"
                  : emptyGateway
                    ? "empty-gateway"
                    : "api",
              ...(upstreamErrorCode && { upstreamErrorCode }),
              cfRay: upstreamError.cfRay,
              providerRequestId: response.headers.get("x-request-id"),
              retryAfter: response.headers.get("retry-after"),
              ...(gatewayFailure && {
                gatewayEvidence: {
                  ...gatewayTiming,
                  requestBytes: gatewayRequestBytes,
                  bodyPresent: body.interrupted ? null : !emptyGateway,
                  server: response.headers
                    .get("server")
                    ?.match(/^[a-z0-9_./-]{1,80}$/i)?.[0],
                  viaHeaderPresent: response.headers.has("via"),
                  proxyStatusHeaderPresent:
                    response.headers.has("proxy-status"),
                  retryAfterMs: response.headers.get("retry-after-ms"),
                  ...(inlineImageShape &&
                    inlineImageShape.mediaTypes.length > 0 && {
                      inlineImageShape,
                    }),
                  ...(inlineVideoShape && { inlineVideoShape }),
                },
              }),
              rateLimitEvidence: rateLimited
                ? {
                    standardLimit: response.headers.has("ratelimit-limit"),
                    vendorLimit: response.headers.has("x-ratelimit-limit"),
                    rateLimitReset: response.headers.has("x-ratelimit-reset"),
                    retryAfterProvided: response.headers.has("retry-after"),
                    retryAfterMsProvided:
                      response.headers.has("retry-after-ms"),
                    retryDelayMs: Number.isFinite(retryDelayMs)
                      ? retryDelayMs
                      : null,
                  }
                : undefined,
              // Some upstreams report unsupported images for multipart requests.
              // Record the actual wire shape and separate media from text arrays.
              ...requestShapeEvidence,
              ...(invalidRequest?.success && {
                providerStepEvidence: {
                  upstreamErrorType: invalidRequest.value.error.type,
                  upstreamErrorCode: invalidRequest.value.error.code ?? null,
                  upstreamErrorParam: invalidRequest.value.error.param ?? null,
                  inlineImageShape,
                  ...(inlineVideoShape && { inlineVideoShape }),
                },
              }),
            },
          },
          willRetry,
          init?.signal,
        );
        const errorResponse = upstreamErrorResponse(response, upstreamError);
        if (body.interrupted) {
          errorResponse.headers.delete("content-length");
        }
        errorResponse.headers.set(
          pendingReceipt === undefined
            ? PROVIDER_FAILURE_LOGGED_HEADER
            : PROVIDER_FAILURE_PENDING_HEADER,
          pendingReceipt ?? "1",
        );
        if (repeatedEmptyResponse || repeatedBareGateway502) {
          const headers = new Headers(errorResponse.headers);
          if (repeatedEmptyResponse) {
            headers.set(REPEATED_EMPTY_RESPONSE_HEADER, "1");
          }
          if (repeatedBareGateway502) {
            headers.set(BARE_GATEWAY_502_RETRIED_HEADER, "1");
          }
          return new Response(errorResponse.body, {
            status: errorResponse.status,
            statusText: errorResponse.statusText,
            headers,
          });
        }
        return errorResponse;
      }
      // The route answered: a model hold on it (the probe after the hold)
      // ends here.
      const endedModelHold = clearProviderModelHold(
        ApiProvider.NANO_GPT,
        requestModel,
      );
      if (endedModelHold) {
        logger.info("[NanoGPT] Model route answered again: hold cleared", {
          model: requestModel,
          upstreamErrorCode: endedModelHold.code,
          heldSince: new Date(endedModelHold.episodeStartedAt).toISOString(),
        });
      }
      const failures = heldFailures;
      const lastHeld = failures.at(-1);
      clearTimeout(retryArrivalTimer);
      heldFailures = [];
      let clearedShapeKey = false;
      for (const failure of failures) {
        if (failure.shapeKey) {
          clearEmptyResponseShape(ApiProvider.NANO_GPT, failure.shapeKey);
          clearedShapeKey = true;
        }
      }
      if (
        !clearedShapeKey &&
        hasRecordedEmptyResponseShapes() &&
        typeof init?.body === "string"
      ) {
        const succeededEvidence = await describeRequestShape(init.body);
        clearEmptyResponseShape(
          ApiProvider.NANO_GPT,
          emptyResponseShapeKey(requestModel, succeededEvidence.requestShape),
        );
      }
      const logRetriedRequest = (
        recovered: boolean,
        replacementReceipt: Record<string, LoggerMetadata>,
      ): void => {
        if (!lastHeld) {
          return;
        }
        logRequestOutcome(
          lastHeld,
          failures.slice(0, -1),
          recovered ? "recovered" : "replacement-incomplete",
          recovered,
          replacementReceipt,
        );
      };
      const streamed =
        response.body &&
        response.headers.get("content-type")?.includes("text/event-stream");
      // SDK retries can change the wire body (for example a lower Terra token
      // cap). Keep the accepted gateway retry's own media shape for comparison.
      const replacementRequest =
        lastHeld?.summary.status === 502 && typeof init?.body === "string"
          ? {
              requestBytes: wireMediaBytes(init.body),
              ...(await describeRequestShape(init.body)),
            }
          : undefined;
      if (lastHeld && !streamed) {
        logRetriedRequest(true, {
          status: response.status,
          ...(replacementRequest && { request: replacementRequest }),
          providerRequestId: readNanoGptRequestId(
            response.headers.get("x-request-id"),
          ),
        });
      }
      // Hold tool-call deltas until each call is complete, and re-send once
      // when NanoGPT ends the stream with "the final tool call was malformed"
      // (prod 2026-11-25..27: GLM 5.3 Uncensored, DeepSeek V4.1 Flash, 14
      // turns ended in an error bubble). The chat loop opts in to replacing
      // already-visible text via the replace marker header.
      // A model's `refusal` field (dropped by the SDK) ends as the
      // content-filter refusal it is (shared/refusal-field.ts).
      const refusalField = {
        logger,
        provider: "NanoGPT",
        model: requestModel,
      };
      const { answersToolResults, owesNoAnswer } = classifyRequestAnswer(
        init?.body,
      );
      return withBufferedToolCalls(
        await surfaceRefusalField(response, refusalField),
        {
          provider: "NanoGPT",
          providerModel: requestModel,
          exposeReceiptId: true,
          requestBody: init?.body,
          onStreamOutcome: lastHeld
            ? (outcome) => {
                logRetriedRequest(outcome.recovered, {
                  status: response.status,
                  ...(replacementRequest && { request: replacementRequest }),
                  ...outcome,
                });
              }
            : undefined,
          logger,
          // A clean empty close after the answer and a silent rename is the
          // complete answer: the outcome (and the retry rows) say recovered.
          owesNoAnswer,
          // Without an alternate, recover from bare EOF and still accept a lone DONE.
          requiresTerminalEvent:
            replaceVisibleRequested &&
            !owesNoAnswer &&
            (failover ? true : "finish-or-done"),
          retry: {
            replaceVisible: replaceVisibleRequested,
            signal: init?.signal,
            resend: () =>
              fetchAttempt(input, init).then((resent) =>
                surfaceStreamRefusal(resent, refusalField),
              ),
            resendWithBrokenCallNote: () =>
              fetchAttempt(input, {
                ...init,
                body: withBrokenCallNote(init?.body),
              }).then((resent) => surfaceStreamRefusal(resent, refusalField)),
          },
          // A malformed tool call on both attempts continues on the model's
          // next route (OpenUncensored for GLM 5.3 Uncensored), billed there.
          ...(failover
            ? {
                failover: {
                  route: failover.label,
                  sameHostFirst: failover.sameHostFirst,
                  start: () => failover.start(init?.body, init?.signal),
                },
                // An empty step after tool results goes to that route too.
                answersToolResults,
              }
            : {}),
          // A stalled NanoGPT route passes new turns to the model's next route.
          onRouteAnswer: (elapsedMs) =>
            recordRouteAnswer(
              ApiProvider.NANO_GPT,
              requestModel,
              routeStallRequester(logger),
              elapsedMs,
            ),
          onUpstreamStall: (evidence) => {
            const record = recordRouteStall(
              ApiProvider.NANO_GPT,
              requestModel,
              {
                ...evidence,
                requester: routeStallRequester(logger),
              },
            );
            logger.info("[NanoGPT] Upstream stall: route held for new turns", {
              model: requestModel,
              holdScope: record.scope,
              ...evidence,
              stallsInHold: record.stalls,
            });
          },
        },
      );
    };
  };

  return {
    chatCompletionRequest: (modelId, body, signal) =>
      createFetch(modelId, "route-failover")(
        `${NANO_GPT_BASE_URL}/chat/completions`,
        {
          method: "POST",
          headers: nanoGptHeaders(endUserId),
          body,
          signal,
        },
      ),
    chat: (modelId: string): OpenAICompatibleChatLanguageModel => {
      const failover =
        failoverRoute?.providerModel === modelId
          ? new RouteFailoverAttempts(
              failoverRoute.route,
              failoverRoute.send,
              logger,
              failoverRoute.recordAbsorbedCharge,
              failoverRoute.alternates,
            )
          : undefined;
      return new NanoGptChatModel(
        modelId,
        {
          provider: ApiProvider.NANO_GPT,
          headers: () => nanoGptHeaders(endUserId),
          includeUsage: true,
          supportedUrls: () => NANO_GPT_SUPPORTED_IMAGE_URLS,
          errorStructure: nanoGptErrorStructure(preferAlternateOnOverload),
          // Real per-call cost (x_nanogpt_pricing / usage.cost) -> provider
          // metadata, so the call bills real cost x markup.
          metadataExtractor: nanoGptCostExtractor,
          url: ({ path }) => `${NANO_GPT_BASE_URL}${path}`,
          fetch: Object.assign(createFetch(modelId, "sdk-request", failover), {
            preconnect: fetchImpl.preconnect,
          }),
        },
        failover,
      );
    },
  };
}

/**
 * NanoGPT reads the model's tool calls itself. One it cannot read comes as an
 * error, not as a call, so the loop has no call to answer with "your input was
 * unreadable". This says the same to the model at the end of the request.
 */
const BROKEN_CALL_NOTE =
  "[Automatic notice, not written by the user: your reply ended in a tool call that could not be read, so no tool ran and nothing of that reply was kept. Reply again. If you need a tool, send the call with complete, valid JSON arguments.]";

const wireRequestSchema = z.looseObject({ messages: z.array(z.json()) });

function withBrokenCallNote(
  body: BodyInit | null | undefined,
): BodyInit | null | undefined {
  const parsed =
    typeof body === "string"
      ? wireRequestSchema.safeParse(parseJsonValue(body)).data
      : undefined;
  return parsed
    ? JSON.stringify({
        ...parsed,
        messages: [
          ...parsed.messages,
          { role: "user", content: BROKEN_CALL_NOTE },
        ],
      })
    : body;
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setTimeout overload the active
 * lib picked).
 */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
