/**
 * Explain a failed generation whose input was a third-party link.
 *
 * Providers fetch public reference URLs themselves and report a broken one in
 * their own words: Seedream "the image format is not supported" for a
 * DeviantArt PAGE link, Veo "Received 404 status code when fetching image from
 * URL" for a made-up example.com path (prod 2026-11-27). Neither tells the
 * user what to change. After such a failure we load the link once ourselves
 * (SSRF-guarded, fixture-aware fetch) and, when it is not a loadable media
 * file, return the concrete reason instead of the provider's text.
 *
 * Only runs on the failure path, so successful generations make no extra
 * request (and recorded fixtures keep their ordinals).
 */

import "server-only";

import {
  fetchPublicUrl,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

export type ReferenceProbeResult =
  | {
      usable: true;
      /** Loaded link's media type and declared size (null when unknown). */
      contentType?: string | null;
      bytes?: number | null;
    }
  | {
      usable: false;
      reason: "notMedia" | "unreachable";
      host: string;
      status: number | null;
      contentType: string | null;
      probeStage:
        | "fetch-error"
        | "public-url-guard"
        | "http-status"
        | "content-type";
      /** The SSRF guard's refusal when it stopped the link (null otherwise). */
      guardRefusal?: string | null;
    };

const PROBE_TIMEOUT_MS = 8000;

export function isHtmlReferenceContentType(
  contentType: string | null,
): boolean {
  const mimeType = contentType?.split(";")[0]?.trim().toLowerCase();
  return mimeType === "text/html" || mimeType === "application/xhtml+xml";
}

function hostOf(url: string): string {
  return URL.canParse(url) ? new URL(url).host : "other";
}

/**
 * Load one public reference link and judge it. data: URIs and own storage
 * files (already inlined by resolveMediaReference) are always usable here.
 */
export async function probeReferenceUrl(params: {
  url: string;
  fetchImpl: typeof globalThis.fetch;
}): Promise<ReferenceProbeResult> {
  const { url, fetchImpl } = params;
  if (!/^https?:\/\//i.test(url)) {
    return { usable: true };
  }
  const host = hostOf(url);
  let response: Response | null;
  let guardRefusal: string | null = null;
  try {
    response = await fetchPublicUrl(
      url,
      fetchImpl,
      {
        method: "GET",
        signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      },
      (outcome) => {
        guardRefusal = outcome.refusal;
      },
    );
  } catch {
    return {
      usable: false,
      reason: "unreachable",
      host,
      status: null,
      contentType: null,
      probeStage: "fetch-error",
    };
  }
  if (!response) {
    return {
      usable: false,
      reason: "unreachable",
      host,
      status: null,
      contentType: null,
      probeStage: "public-url-guard",
      guardRefusal,
    };
  }
  const contentType =
    response.headers.get("content-type")?.split(";")[0]?.trim() ?? null;
  // Headers are all we need: release the body without blocking on a teed clone.
  void response.body?.cancel().catch(() => undefined);
  if (!response.ok) {
    return {
      usable: false,
      reason: "unreachable",
      host,
      status: response.status,
      contentType,
      probeStage: "http-status",
    };
  }
  if (isHtmlReferenceContentType(contentType)) {
    return {
      usable: false,
      reason: "notMedia",
      host,
      status: response.status,
      contentType,
      probeStage: "content-type",
    };
  }
  const declaredBytes = Number(response.headers.get("content-length"));
  return {
    usable: true,
    contentType,
    bytes:
      Number.isFinite(declaredBytes) && declaredBytes > 0
        ? declaredBytes
        : null,
  };
}

/**
 * Probe every public link of a failed request (max 4) and return the first
 * unusable one, logged once with the provider's own error so the row explains
 * the failure end to end.
 */
export async function findUnusableReference(params: {
  urls: readonly string[];
  fetchImpl: typeof globalThis.fetch;
  logger: EndpointLogger;
  logTag: "ImageGen" | "VideoGen";
  model: string;
  provider: string;
  providerError: string;
}): Promise<Extract<ReferenceProbeResult, { usable: false }> | null> {
  const { urls, fetchImpl, logger, logTag, model, provider, providerError } =
    params;
  const publicUrls = urls.filter((url) => /^https?:\/\//i.test(url));
  for (const [index, url] of publicUrls.slice(0, 4).entries()) {
    const result = await probeReferenceUrl({ url, fetchImpl });
    if (!result.usable) {
      // A host that does not exist in DNS (NXDOMAIN, e.g. a storage host a
      // model invented: prod 2026-12-14) is a missing link, answered like
      // describe_image's: info receipt, the user gets the link message.
      if (result.guardRefusal === UNKNOWN_HOST_REFUSAL) {
        logger.info(OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN, {
          tool: logTag === "ImageGen" ? "generate-image" : "generate-video",
          host: result.host,
          model,
          provider,
        });
        return result;
      }
      logger.warn(`[${logTag}] Provider failed on an unusable reference link`, {
        model,
        provider,
        reason: result.reason,
        host: result.host,
        status: result.status,
        contentType: result.contentType,
        probeStage: result.probeStage,
        referenceNumber: index + 1,
        referenceCount: publicUrls.length,
        providerError: providerError.slice(0, 300),
      });
      return result;
    }
  }
  return null;
}
