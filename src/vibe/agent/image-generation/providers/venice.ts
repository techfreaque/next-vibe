import "server-only";

import { coreEnv } from "next-vibe/core/env";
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

import { agentEnv } from "../../env";
import { parseBase64DataUri } from "../../shared/media-generation";
import { pollDelay } from "../../shared/poll-delay";
import {
  extractHeaderRequestId,
  normalizeProviderJobId,
} from "../../shared/provider-job-id";
import { parseAspectRatio } from "../aspect-ratio";
import { ImageSize } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  classifyImageProviderError,
  type ImageProviderFailureKindValue,
} from "../provider-error";

/**
 * Venice.ai image generation via its OpenAI-compatible endpoint.
 * `moderation: "low"` returns adult content unblurred — the model's content
 * tier (UNCENSORED) already gates who can pick it, so Venice must not
 * second-guess that with a blur.
 */

const VENICE_IMAGES_URL = "https://api.venice.ai/api/v1/images/generations";
const VENICE_IMAGE_EDIT_URL = "https://api.venice.ai/api/v1/image/edit";
const VENICE_GENERATION_PROMPT_LIMIT = 1500;
const VENICE_RETRY_WAIT_MS = 3000;
const VENICE_RETRY_MAX_WAIT_MS = 8000;

interface VeniceImageResponse {
  id?: string;
  data?: Array<{ b64_json?: string; url?: string }>;
  error?: string | { message?: string };
}

interface VeniceImageResult {
  imageUrl: string;
  providerJobId?: string;
  providerEdgeId?: string;
  submittedSize?: string;
}

/** Error body shape returned by the edit endpoint (JSON on failure only). */
interface VeniceEditErrorResponse {
  error?: string | { message?: string };
  details?: string;
}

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

function errorMessageOf(data: VeniceImageResponse, status: number): string {
  if (typeof data.error === "string") {
    return data.error;
  }
  return data.error?.message ?? `HTTP ${status}`;
}

function readProviderEdgeId(headers: Headers): string | undefined {
  return headers.get("cf-ray")?.match(/^[0-9a-f]{16,32}-[a-z]{3}$/i)?.[0];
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
    fetchImpl,
  } = params;
  const { t } = scopedTranslation.scopedT(locale);

  if (!agentEnv.VENICE_AI_API_KEY) {
    return fail({
      message: t("post.errors.apiKeyNotConfigured"),
      errorType: ErrorResponseTypes.BAD_REQUEST,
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
    });
  }

  // Venice's OpenAI-compatible generations endpoint validates this field
  // before model dispatch. The separate edit endpoint has its own contract.
  if (prompt.length > VENICE_GENERATION_PROMPT_LIMIT) {
    logger.error("[Venice Images] Generation prompt exceeds endpoint limit", {
      model: providerModel,
      promptLength: prompt.length,
      promptLimit: VENICE_GENERATION_PROMPT_LIMIT,
      promptUtf8Bytes: Buffer.byteLength(prompt),
      requestedSize: size,
      requestedAspectRatio: aspectRatio,
      providerDispatched: false,
    });
    return fail({
      message: t("post.errors.venicePromptTooLong", {
        limit: VENICE_GENERATION_PROMPT_LIMIT,
        length: prompt.length,
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }

  const apiSize = mapSizeToVenice(providerModel, size, aspectRatio);
  logger.debug("[Venice Images] Generating image", {
    model: providerModel,
    size: apiSize,
    promptLength: prompt.length,
  });

  try {
    const send = (): Promise<Response> =>
      fetchImpl(VENICE_IMAGES_URL, {
        method: "POST",
        headers: {
          // eslint-disable-next-line i18next/no-literal-string
          Authorization: `Bearer ${agentEnv.VENICE_AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: providerModel,
          prompt,
          n: 1,
          size: apiSize,
          response_format: "b64_json",
          output_format: "webp",
          moderation: "low",
        }),
      });
    let response = await send();
    let attempts = 1;
    const firstStatus = response.status;
    let retryDelayMs: number | null = null;
    // "The model is at capacity. Please try again later." (503, prod
    // 2026-11-25 chroma) clears within seconds: one paced retry before the
    // user sees an outage. Nothing is billed for the refused attempt.
    if (response.status === 503 || response.status === 429) {
      const retryAfterSeconds = Number(response.headers.get("retry-after"));
      const waitMs =
        Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
          ? Math.min(retryAfterSeconds * 1000, VENICE_RETRY_MAX_WAIT_MS)
          : VENICE_RETRY_WAIT_MS;
      retryDelayMs = waitMs;
      logger.debug("[Venice Images] Busy, retrying once", {
        status: response.status,
        model: providerModel,
        waitMs,
      });
      await response.body?.cancel().catch(() => undefined);
      await pollDelay(waitMs, response);
      response = await send();
      attempts = 2;
    }

    // A gateway error page (HTML 502/503) is an outage, not a parse crash.
    const rawText = await response.text();
    let data: VeniceImageResponse;
    let responseWasJson = true;
    try {
      data = JSON.parse(rawText) as VeniceImageResponse;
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
      logger.error("[Venice Images] API error", {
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
          retryDelayMs,
          responseWasJson,
        },
        providerJobId:
          extractHeaderRequestId(response.headers, [
            "x-venice-request-id",
            "x-request-id",
            "request-id",
            "cf-ray",
          ]) ?? null,
      });
      return fail({
        // The status tells a refusal (400/403) from an outage (5xx/429).
        message: t("post.errors.externalServiceError", {
          message: `${failure.error} (HTTP ${String(response.status)})`,
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }

    const first = data.data?.[0];
    const imageUrl = first?.b64_json
      ? `data:image/webp;base64,${first.b64_json}`
      : first?.url;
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
    });
  } catch (error) {
    const errorMessage = parseError(error).message;
    logger.error("[Venice Images] Request failed", { error: errorMessage });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}

/** Map a Content-Type header to a safe image mime for the data URI. */
function imageMimeFromContentType(contentType: string | null): string {
  if (contentType?.startsWith("image/")) {
    return contentType.split(";")[0].trim();
  }
  // eslint-disable-next-line i18next/no-literal-string
  return "image/png";
}

function editErrorMessageOf(
  data: VeniceEditErrorResponse,
  status: number,
): string {
  const base =
    typeof data.error === "string"
      ? data.error
      : (data.error?.message ?? `HTTP ${status}`);
  return data.details ? `${base}: ${data.details}` : base;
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
  } = params;
  const { t } = scopedTranslation.scopedT(locale);

  logger.debug("[Venice Images] Editing image", {
    model: providerModel,
    promptLength: prompt.length,
  });

  try {
    // The repository hands over own storage files (and browser uploads) as
    // a base64 data URI: decode it, never fetch it. Only a public third-party
    // URL is fetched, SSRF-guarded and fixture-aware.
    let refBase64: string;
    const inline = parseBase64DataUri(inputMediaUrl);
    if (inline) {
      refBase64 = inline.base64;
    } else {
      const referenceFetchEvidence: {
        redirectHops: number | null;
        guardRefusal: string | null;
      } = { redirectHops: null, guardRefusal: null };
      const refRes = await fetchPublicUrl(
        inputMediaUrl,
        fetchImpl,
        {},
        ({ redirectHops, refusal }) => {
          referenceFetchEvidence.redirectHops = redirectHops;
          referenceFetchEvidence.guardRefusal = refusal;
        },
      );
      if (!refRes?.ok) {
        const refUrl = URL.canParse(inputMediaUrl)
          ? new URL(inputMediaUrl)
          : null;
        // Own storage links never get here (resolveMediaReference inlines
        // them), so an own-host link that 404s is a page or a path the
        // storage parser did not recognise (prod 2026-11-25, 2 rows): log
        // our own path so the next one shows which. Third-party paths stay
        // out (user content).
        const ownHost =
          refUrl !== null &&
          URL.canParse(coreEnv.NEXT_PUBLIC_APP_URL) &&
          new URL(coreEnv.NEXT_PUBLIC_APP_URL).host === refUrl.host;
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
          ownHostPath: ownHost ? refUrl.pathname.slice(0, 200) : null,
          contentType: refRes?.headers.get("content-type") ?? null,
          model: providerModel,
          providerStepEvidence: referenceFetchEvidence,
        });
        await refRes?.body?.cancel().catch(() => undefined);
        return fail({
          message: t("post.errors.referenceUnreachable", {
            host: refUrl?.host ?? "-",
            status: String(refRes?.status ?? "-"),
          }),
          // The repository passes NOT_FOUND through as the link problem.
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const refArrayBuf = await refRes.arrayBuffer();
      refBase64 = Buffer.from(new Uint8Array(refArrayBuf)).toString("base64");
    }

    const response = await fetchImpl(VENICE_IMAGE_EDIT_URL, {
      method: "POST",
      headers: {
        // eslint-disable-next-line i18next/no-literal-string
        Authorization: `Bearer ${agentEnv.VENICE_AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: providerModel,
        prompt,
        image: refBase64,
        aspect_ratio: aspectRatio,
        safe_mode: false,
        output_format: "webp",
      }),
    });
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
        referenceKind: inline ? "inline" : "downloaded",
        referenceBase64Chars: refBase64.length,
        promptLength: prompt.length,
        contentType: response.headers.get("content-type")?.split(";")[0] ?? null,
      },
    };

    if (!response.ok) {
      let providerMessage: string;
      try {
        const errData = (await response.json()) as VeniceEditErrorResponse;
        providerMessage = editErrorMessageOf(errData, response.status);
      } catch {
        providerMessage = `HTTP ${response.status}`;
      }
      const failure = describeVeniceImageFailure(
        providerMessage,
        response.status,
      );
      logger.error("[Venice Images] Edit API error", {
        ...failure,
        status: response.status,
        ...editResponseEvidence,
      });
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
    return success({ imageUrl, providerJobId, providerEdgeId });
  } catch (error) {
    const errorMessage = parseError(error).message;
    logger.error("[Venice Images] Edit request failed", {
      error: errorMessage,
    });
    return fail({
      message: t("post.errors.requestFailed", { message: errorMessage }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
}
