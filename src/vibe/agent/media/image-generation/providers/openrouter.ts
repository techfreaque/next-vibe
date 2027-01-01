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
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { agentEnv } from "../../../env";
import { sendMediaOrder } from "../../shared/media-call-scope";
import { parseBase64DataUri } from "../../shared/media-generation";
import { MediaRequestTrace } from "../../shared/media-request-trace";
import { mediaResponseReceipt } from "../../shared/media-tool-timing";
import { resolveOpenRouterUsageCost } from "../../shared/openrouter-usage-cost";
import { pollDelay } from "../../shared/poll-delay";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "../../shared/provider-job-id";
import { parseRetryAfterMs } from "../../shared/retry-after";
import { stoppedMediaCall } from "../../shared/stopped-media-call";
import { scopedTranslation } from "../i18n";
import { readImageDimensions } from "../image-dimensions";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
  isOpenRouterMetaPolicyRefusal,
  isUndecodableImageReference,
} from "../provider-error";
import { probeReferenceUrl, sniffReferenceImageType } from "../reference-probe";

/**
 * OpenRouter dedicated image generation via POST /api/v1/images.
 *
 * Only dedicated text-to-image / image-edit models are routed here (flux.2-*,
 * qwen-image-3*, seedream, riverflow, grok-imagine). Multimodal LLM image
 * models (gemini/gpt image preview) are token-based and go through the headless
 * AI runner instead, never this provider.
 *
 * The old chat/completions path 404s for these models with
 * "... is an image generation model and cannot be used with the
 * chat/completions endpoint. Use the /api/v1/images endpoint instead."
 *
 * Image-to-image/edit: a reference image URL is passed in `input_references`.
 * Aspect ratio: `aspect_ratio` (per-model enum, see
 * GET /api/v1/images/models/<id>/endpoints). A model that rejects the ratio
 * is retried once without it; the repository then reports the real size.
 * Response images come back as base64 in `data[i].b64_json` (no hosted URL), so
 * the bytes are wrapped as a `data:` URI for the repository's storage step to
 * fetch and persist (never inlined into model context).
 */

const OPENROUTER_IMAGES_URL = "https://openrouter.ai/api/v1/images";
const OPENROUTER_RETRY_DELAY_MS = 1500;
const OPENROUTER_MAX_RETRY_AFTER_MS = 15_000;

const openRouterImagesResponseSchema = z.object({
  id: z.string().optional(),
  data: z
    .array(
      z.object({
        b64_json: z.string().optional(),
        media_type: z.string().optional(),
        url: z.string().optional(),
      }),
    )
    .nullish(),
  error: z
    .object({
      message: z.string().optional(),
      code: z.number().int().min(400).max(599).optional().catch(undefined),
      metadata: z
        .object({
          provider_name: z.string().optional(),
          // The upstream model host's own answer (JSON text or plain text).
          raw: z.json().optional().catch(undefined),
        })
        .nullish(),
    })
    .nullish(),
  usage: z.object({ cost: z.number().optional() }).nullish(),
});

/** Coerce the provider-reported media type to a safe image mime. */
function safeImageMime(mediaType: string | undefined): string {
  if (mediaType && mediaType.startsWith("image/")) {
    return mediaType.split(";")[0].trim();
  }
  // eslint-disable-next-line i18next/no-literal-string
  return "image/png";
}

/**
 * The provider's stated reason, safe to log: URLs masked, the prompt never
 * echoed (a reason quoting the prompt is dropped), capped. Prod 2026-12-10/11
 * (7h1ml7Kt): ten Seedream 5.5 edits answered HTTP 400 with a usable
 * reference and no logged reason, so the rejected request shape stayed
 * unknown.
 */
export function loggableProviderReason(
  parts: readonly (z.core.util.JSONType | undefined)[],
  prompt: string,
): string | null {
  const text = parts
    .map((part) =>
      typeof part === "string"
        ? part
        : part === undefined || part === null
          ? ""
          : JSON.stringify(part),
    )
    .filter((part) => part.trim().length > 0)
    .join(" | ");
  if (!text) {
    return null;
  }
  const probe = prompt.trim().slice(0, 40);
  if (probe.length >= 12 && text.includes(probe)) {
    return null;
  }
  return text
    .replace(/(?:https?:\/\/|data:)[^\s"'<>]+/gi, "<url>")
    .slice(0, 400);
}

/**
 * What an inline reference really holds, never its content: a provider's
 * "error processing images[0]" names no reason (prod _OI_aj3f8npBe92u).
 */
function inlineReferenceFacts(
  inputMediaUrl: string | null | undefined,
): Record<string, string | number | null> {
  const inline = inputMediaUrl ? parseBase64DataUri(inputMediaUrl) : null;
  if (!inline) {
    return {};
  }
  const bytes = Buffer.from(inline.base64, "base64");
  const size = readImageDimensions(bytes);
  return {
    referenceContentType: sniffReferenceImageType(bytes),
    referenceDeclaredType: inline.mimeType,
    referenceBytes: bytes.byteLength,
    referenceWidth: size?.width ?? null,
    referenceHeight: size?.height ?? null,
  };
}

/** OpenRouter's 4xx for a ratio the model does not offer. */
function isAspectRatioRejection(status: number, message: string): boolean {
  return status >= 400 && status < 500 && /aspect[_ ]?ratio/i.test(message);
}

/** An upstream refusal of a reference URL that answered with a redirect. */
const REFERENCE_REDIRECT_REFUSAL =
  /(?:input|reference|image)[^"]{0,40}url[^"]{0,40}(?:returned|status)\D{0,10}HTTP 30[1278]/i;

/**
 * The URL a redirecting reference ends at, when every hop passes the public
 * URL guard and the end answers 2xx. Null when it does not redirect or fails.
 */
export async function resolveReferenceRedirect(
  url: string,
  fetchImpl: typeof globalThis.fetch,
): Promise<{ url: string; redirectHops: number } | null> {
  let finalUrl: string | undefined;
  let redirectHops = 0;
  try {
    const response = await fetchPublicUrl(
      url,
      fetchImpl,
      { method: "GET", signal: AbortSignal.timeout(10_000) },
      (outcome) => {
        finalUrl = outcome.finalUrl;
        redirectHops = outcome.redirectHops;
      },
    );
    void response?.body?.cancel().catch(() => undefined);
    return response?.ok && finalUrl && redirectHops > 0 && finalUrl !== url
      ? { url: finalUrl, redirectHops }
      : null;
  } catch {
    return null;
  }
}

export async function generateWithOpenRouter(params: {
  providerModel: string;
  prompt: string;
  /** Requested ratio ("16:9"); omitted = provider default (square). */
  aspectRatio?: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
  inputMediaUrl?: string | null;
  nextRouteAvailable?: boolean;
  signal?: AbortSignal;
  onProviderJobId?: (providerJobId: string) => void;
  /** Fixture-aware fetch bound once per generation (see createFixtureFetch). */
  fetchImpl: typeof globalThis.fetch;
}): Promise<
  ResponseType<{
    imageUrl: string;
    upstreamCostUsd?: number;
    providerJobId?: string;
    providerEdgeId?: string;
    submittedSize?: string;
    refusal?: { kind: "contentPolicy" | "reference"; message: string };
  }>
> {
  const {
    providerModel,
    prompt,
    aspectRatio,
    logger,
    locale,
    inputMediaUrl,
    nextRouteAvailable = false,
    signal,
    onProviderJobId,
    fetchImpl: providerFetch,
  } = params;
  const requests = new MediaRequestTrace(providerFetch);
  const fetchImpl = requests.fetch;
  const { t } = scopedTranslation.scopedT(locale);

  if (!agentEnv.OPENROUTER_API_KEY) {
    return fail({
      message: t("post.errors.apiKeyNotConfigured"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
  }

  logger.debug("[OpenRouter Image] Generating image", {
    model: providerModel,
    promptLength: prompt.length,
    imageToImage: Boolean(inputMediaUrl),
  });

  let referenceUrl = inputMediaUrl;
  const request = (withAspectRatio: boolean): Promise<Response> =>
    sendMediaOrder(fetchImpl)(OPENROUTER_IMAGES_URL, {
      method: "POST",
      signal,
      headers: {
        // eslint-disable-next-line i18next/no-literal-string
        Authorization: `Bearer ${agentEnv.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        // eslint-disable-next-line i18next/no-literal-string
        "HTTP-Referer": "https://unbottled.ai",
        // eslint-disable-next-line i18next/no-literal-string
        "X-Title": "Unbottled AI",
      },
      body: JSON.stringify({
        model: providerModel,
        prompt,
        ...(withAspectRatio && aspectRatio
          ? { aspect_ratio: aspectRatio }
          : {}),
        ...(referenceUrl
          ? {
              input_references: [
                { type: "image_url", image_url: { url: referenceUrl } },
              ],
            }
          : {}),
      }),
    });

  try {
    let response = await request(true);
    let rawText = await response.text();
    let retriedTransient5xx = false;

    // A transient 5xx outage on a single-route OpenRouter image model (e.g.
    // Meta "The backend is temporarily unavailable. Please retry.", prod
    // EUzD-EvJt9_JuJto) is retried once honoring Retry-After. When another
    // route can serve the model, hand back the outage immediately for failover.
    if (
      !nextRouteAvailable &&
      !signal?.aborted &&
      !response.ok &&
      response.status >= 500 &&
      response.status < 600
    ) {
      const retryAfterMs = parseRetryAfterMs(response.headers);
      if (
        retryAfterMs === null ||
        retryAfterMs <= OPENROUTER_MAX_RETRY_AFTER_MS
      ) {
        logger.info(
          "[OpenRouter Image] Retrying after transient upstream HTTP 5xx",
          {
            model: providerModel,
            status: response.status,
            providerJobId:
              extractHeaderRequestId(response.headers, [
                "x-generation-id",
                "x-request-id",
              ]) ?? null,
            retryAfterMs,
          },
        );
        await pollDelay(
          Math.max(OPENROUTER_RETRY_DELAY_MS, retryAfterMs ?? 0),
          response,
          signal,
        );
        if (!signal?.aborted) {
          retriedTransient5xx = true;
          response = await request(true);
          rawText = await response.text();
        }
      }
    }

    const retriedWithoutAspectRatio =
      Boolean(aspectRatio) && isAspectRatioRejection(response.status, rawText);
    if (retriedWithoutAspectRatio) {
      logger.warn("[OpenRouter Image] Model rejected the aspect ratio", {
        model: providerModel,
        aspectRatio,
        status: response.status,
      });
      response = await request(false);
      rawText = await response.text();
    }

    // The upstream fetches the reference itself and does not follow
    // redirects (prod 2026-12-14 7h1ml7KtzCostxw4: Black Forest Labs "input
    // URL fetch failed: returned HTTP 302"). Resolve the redirect behind the
    // public-URL guard and send the URL that answers, once.
    const redirectedReference =
      referenceUrl &&
      /^https?:\/\//i.test(referenceUrl) &&
      REFERENCE_REDIRECT_REFUSAL.test(rawText)
        ? await resolveReferenceRedirect(referenceUrl, fetchImpl)
        : null;
    if (redirectedReference) {
      logger.info("[OpenRouter Image] Reference redirect resolved, resending", {
        model: providerModel,
        redirectHops: redirectedReference.redirectHops,
      });
      referenceUrl = redirectedReference.url;
      response = await request(!retriedWithoutAspectRatio);
      rawText = await response.text();
    }

    const headerRequestId = extractHeaderRequestId(response.headers, [
      "x-generation-id",
      "x-request-id",
    ]);
    const responseReceipt = mediaResponseReceipt(response.headers);
    let responseShape:
      | ReturnType<typeof openRouterImagesResponseSchema.safeParse>
      | undefined;
    try {
      responseShape = openRouterImagesResponseSchema.safeParse(
        JSON.parse(rawText),
      );
    } catch {
      // The response body can contain private prompt or reference data.
    }
    if (!responseShape?.success) {
      logger.error("[OpenRouter Image] Invalid response", {
        model: providerModel,
        status: response.status,
        providerJobId: headerRequestId ?? null,
        ...responseReceipt,
        failureKind: responseShape ? "invalid-envelope" : "invalid-json",
        responseChars: rawText.length,
      });
      return fail({
        message: t("post.errors.generationFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const data = responseShape.data;
    const providerJobId = headerRequestId ?? normalizeProviderJobId(data.id);
    if (!response.ok || data.error) {
      const errorMsg = data.error?.message ?? `HTTP ${response.status}`;
      const errorStatus = data.error?.code ?? response.status;
      const errorWithStatus = `${errorMsg} (HTTP ${errorStatus})`;
      const providerName = data.error?.metadata?.provider_name;
      const callerRejection =
        (errorStatus === 400 || errorStatus === 422) &&
        (response.ok || response.status === 400 || response.status === 422);
      const metaPolicyRefusal = isOpenRouterMetaPolicyRefusal(
        response.status,
        errorStatus,
        providerName,
        errorMsg,
      );
      const reportedKind = metaPolicyRefusal
        ? ImageProviderFailureKind.CONTENT_POLICY
        : classifyImageProviderError(errorWithStatus);
      const contentRefusal =
        (callerRejection ||
          (errorStatus === 403 && (response.ok || response.status === 403))) &&
        reportedKind === ImageProviderFailureKind.CONTENT_POLICY;
      // An upstream 400 mentioning a network or gateway can describe its
      // attempt to read a reference. Only matching HTTP/envelope evidence
      // can establish an outage for this response.
      const failureKind =
        callerRejection && reportedKind === ImageProviderFailureKind.OUTAGE
          ? ImageProviderFailureKind.OTHER
          : reportedKind;
      const configurationError =
        /no model found|invalid model|does not support image output|no provider.+supports|openrouter_key_limit/i.test(
          errorMsg,
        );
      const unreadableReference =
        callerRejection &&
        Boolean(inputMediaUrl) &&
        (isUndecodableImageReference(errorMsg) ||
          isUndecodableImageReference(
            JSON.stringify(data.error?.metadata?.raw) ?? "",
          ));
      const reference =
        callerRejection &&
        reportedKind === ImageProviderFailureKind.OTHER &&
        !configurationError &&
        !unreadableReference &&
        inputMediaUrl &&
        /^https?:\/\//i.test(inputMediaUrl)
          ? await probeReferenceUrl({ url: inputMediaUrl, fetchImpl })
          : null;
      const badReference = reference?.usable === false ? reference : null;
      const evidence = {
        status: response.status,
        providerErrorCode: data.error?.code ?? null,
        providerJobId: providerJobId ?? null,
        ...responseReceipt,
        upstreamProvider:
          typeof providerName === "string" &&
          /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,63}$/.test(providerName)
            ? providerName
            : null,
        model: providerModel,
        imageToImage: Boolean(inputMediaUrl),
        streamFailureEvidence: {
          // Only attribute an explicit provider reason. Never infer it from
          // the user's prompt or reference image.
          hasErrorEnvelope: Boolean(data.error),
          hasProviderErrorMessage: Boolean(data.error?.message),
          providerReason: loggableProviderReason(
            [data.error?.message, data.error?.metadata?.raw],
            prompt,
          ),
          reportedFailureKind: reportedKind,
          requestFailureClass: configurationError
            ? "model-configuration"
            : contentRefusal
              ? "content-policy"
              : unreadableReference
                ? "undecodable-reference"
                : badReference
                  ? badReference.reason
                  : callerRejection
                    ? "upstream-rejected-request"
                    : null,
          referenceProbe: reference?.usable ?? null,
          referenceContentType:
            reference?.usable === true ? reference.contentType : null,
          referenceBytes: reference?.usable === true ? reference.bytes : null,
          reportedPolicyCategory:
            failureKind !== "contentPolicy"
              ? null
              : /flagged for[^.\n]{0,80}\bsexual\b/i.test(errorMsg)
                ? "sexual-content"
                : "unclassified",
          promptChars: prompt.length,
          inlineReference: inputMediaUrl?.startsWith("data:") ?? false,
          ...inlineReferenceFacts(inputMediaUrl),
          hasResponseContentType: response.headers.has("content-type"),
        },
        requestedAspectRatio: aspectRatio ?? null,
        retriedWithoutAspectRatio,
        ...(retriedTransient5xx && { retriedTransient5xx }),
        failureKind: badReference
          ? badReference.reason
          : configurationError
            ? "model-configuration"
            : failureKind,
        referenceHost: badReference?.host,
        referenceStatus: badReference?.status,
      };
      if (contentRefusal || badReference) {
        if (metaPolicyRefusal) {
          logger.error("[OpenRouter Image] Request refused", evidence);
        } else {
          logger.info("[OpenRouter Image] Request refused", evidence);
        }
        return success({
          imageUrl: "",
          // Carry the receipt into tool timing even when no image was delivered.
          providerJobId,
          refusal: badReference
            ? {
                kind: "reference",
                message:
                  badReference.reason === "notMedia"
                    ? t("post.errors.referenceNotImage", {
                        host: badReference.host,
                      })
                    : t("post.errors.referenceUnreachable", {
                        host: badReference.host,
                        status: String(badReference.status ?? "-"),
                      }),
              }
            : {
                kind: "contentPolicy",
                // The repository names the model and the less filtered ones.
                message: t("post.errors.providerPromptRejected"),
              },
        });
      }
      logger.error("[OpenRouter Image] API error", evidence);
      if (unreadableReference) {
        return fail({
          message: t("post.errors.referenceUnreadable", {
            model: "OpenRouter",
          }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          expected: true,
        });
      }
      return fail({
        message:
          failureKind === ImageProviderFailureKind.OUTAGE
            ? t("post.errors.providerOutage", { error: `HTTP ${errorStatus}` })
            : callerRejection
              ? t("post.errors.generationFailedWithReason", {
                  error: `HTTP ${errorStatus}`,
                })
              : t("post.errors.generationFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    // Images are returned as base64 in data[i].b64_json (no hosted URL). Wrap as
    // a data: URI so the repository's storage step fetches + persists it. Some
    // providers may return a hosted url instead — honor it when present.
    const first = data.data?.[0];
    const imageUrl = first?.b64_json
      ? `data:${safeImageMime(first.media_type)};base64,${first.b64_json}`
      : first?.url;

    if (!imageUrl) {
      logger.error("[OpenRouter Image] No image in response", {
        model: providerModel,
        providerJobId: providerJobId ?? null,
        hasData: Boolean(data.data),
        dataCount: data.data?.length ?? 0,
      });
      return fail({
        message: t("post.errors.noImageUrl"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    if (providerJobId) {
      onProviderJobId?.(providerJobId);
    }

    const upstreamCostUsd = await resolveOpenRouterUsageCost({
      reportedCostUsd: data.usage?.cost,
      response,
      generationId: providerJobId,
      apiKey: agentEnv.OPENROUTER_API_KEY,
      fetchImpl,
      logger,
      providerModel,
    });

    logger.debug("[OpenRouter Image] Image generated successfully", {
      providerJobId: providerJobId ?? null,
      upstreamCostUsd: upstreamCostUsd ?? null,
    });
    // The real charge (usage.cost) is billed x markup by the repository.
    return success({
      imageUrl,
      upstreamCostUsd,
      providerJobId,
      providerEdgeId: responseReceipt.edgeRequestId,
      submittedSize: retriedWithoutAspectRatio ? undefined : aspectRatio,
    });
  } catch (error) {
    const stopped = stoppedMediaCall({
      error,
      signal,
      provider: "OpenRouter",
      model: providerModel,
      locale,
      logger,
      receipt: requests.receipt(),
    });
    if (stopped) {
      return stopped;
    }
    const errorMessage = parseError(error).message;
    logger.error("[OpenRouter Image] Request failed", {
      error: errorMessage,
      ...requests.receipt(),
    });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
