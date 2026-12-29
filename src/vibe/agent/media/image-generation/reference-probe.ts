/**
 * Third-party reference links for image/video generation.
 *
 * Before dispatch (inlineExternalReference): providers fetch a public
 * reference URL themselves, and CDNs that block them (signed, expiring or
 * hotlink-protected links such as Instagram/Facebook fbcdn, prod 2026-12-15)
 * fail the job with "Error while downloading". So we load the link once
 * ourselves through the SSRF guard (public addresses only, re-checked after
 * DNS and on every redirect, http(s) only), bounded in size, and accept it
 * only when the content type AND the magic bytes say image. The provider then
 * gets the bytes as a data URI, the same form our own storage files take.
 * Video/audio links and images over the upload cap stay links, but only
 * after their first bytes proved the media kind. A link that yields no such
 * media (a web page, a 403/404, a timeout) is refused before the provider
 * call: nothing is charged and the user is told to attach the file instead.
 *
 * After a failure (findUnusableReference): explain a failed generation whose
 * input was still a third-party link.
 *
 * Providers fetch public reference URLs themselves and report a broken one in
 * their own words: Seedream "the image format is not supported" for a
 * DeviantArt PAGE link, Veo "Received 404 status code when fetching image from
 * URL" for a made-up example.com path (prod 2026-11-27). Neither tells the
 * user what to change. After such a failure we load the link once ourselves
 * (SSRF-guarded, fixture-aware fetch) and, when it is not a loadable media
 * file, return the concrete reason instead of the provider's text.
 *
 * findUnusableReference only runs on the failure path. The pre-dispatch load
 * takes the place of the provider's own reference fetch in recordings, so a
 * recorded link replays at the ordinal the provider's fetch used.
 */

import "server-only";

import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import {
  fetchPublicUrl,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { DIRECT_FILE_DEADLINE_MS } from "../../tools/fetch-url-content/direct-fetch";
import { readBoundedBody } from "../shared/fixture-download";
import type { ResolvedMediaSource } from "../shared/media-generation";
import {
  directShareMediaUrl,
  PAGE_IMAGE_SCAN_BYTES,
  sharePageImageUrl,
} from "../shared/remote-media-reference";
import { describeAudioContainer } from "../speech-to-text/audio-container";
import { isProviderModelUnderMaintenance } from "./provider-error";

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
        | "content-type"
        | "body"
        | "magic-bytes";
      /** The SSRF guard's refusal when it stopped the link (null otherwise). */
      guardRefusal?: string | null;
      deadlineExceeded?: true;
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
  // An expired source link cannot explain a model-wide maintenance refusal.
  if (isProviderModelUnderMaintenance(providerError)) {
    return null;
  }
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

/** Header types that say nothing about the payload: the bytes decide. */
const GENERIC_CONTENT_TYPES = new Set([
  "application/octet-stream",
  "binary/octet-stream",
]);

/** Leading bytes read from a link we pass on unchanged (signatures only). */
const SIGNATURE_BYTES = 64;

export type ReferenceMediaKind = "image" | "video" | "audio";

/** Image type from the leading bytes, or null when no known signature. */
export function sniffReferenceImageType(bytes: Uint8Array): string | null {
  const startsWith = (offset: number, ...signature: number[]): boolean =>
    signature.every((value, index) => bytes[offset + index] === value);
  const ascii = (from: number, to: number): string =>
    String.fromCodePoint(...bytes.subarray(from, to));
  if (startsWith(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) {
    return "image/png";
  }
  if (startsWith(0, 0xff, 0xd8, 0xff)) {
    return "image/jpeg";
  }
  if (ascii(0, 4) === "GIF8") {
    return "image/gif";
  }
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
    return "image/webp";
  }
  if (ascii(4, 8) === "ftyp") {
    const brand = ascii(8, 12);
    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
    if (["heic", "heix", "heim", "heis", "mif1", "msf1"].includes(brand)) {
      return "image/heic";
    }
  }
  if (ascii(0, 2) === "BM" && bytes.byteLength > 26) {
    return "image/bmp";
  }
  return null;
}

/**
 * Do the leading bytes carry a container of this media kind? Images: the
 * image signatures above. Video: MP4/MOV (ISO-BMFF), WebM/MKV, Ogg. Audio:
 * MP3, WAV, Ogg, FLAC, M4A (ISO-BMFF), WebM.
 */
export function hasMediaSignature(
  bytes: Uint8Array,
  kind: ReferenceMediaKind,
): boolean {
  if (kind === "image") {
    return sniffReferenceImageType(bytes) !== null;
  }
  // An AVIF/HEIC still is ISO-BMFF too, but never a video or audio stream.
  if (sniffReferenceImageType(bytes) !== null) {
    return false;
  }
  const { container } = describeAudioContainer(bytes);
  if (kind === "video") {
    return container === "mp4" || container === "webm" || container === "ogg";
  }
  return (
    (container !== "empty" && container !== "unknown") ||
    String.fromCodePoint(...bytes.subarray(0, 4)) === "fLaC"
  );
}

/** Media kind a specific header names, null for generic or missing types. */
function headerMediaKind(
  contentType: string | null,
): ReferenceMediaKind | null {
  if (contentType?.startsWith("image/")) {
    return "image";
  }
  if (contentType?.startsWith("video/")) {
    return "video";
  }
  if (contentType?.startsWith("audio/")) {
    return "audio";
  }
  return null;
}

/** First `maxBytes` of a body without downloading the rest. */
async function readPrefix(
  response: Response,
  maxBytes: number,
): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) {
    return new Uint8Array(0);
  }
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (length < maxBytes) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      chunks.push(value);
      length += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  const size = Math.min(length, maxBytes);
  const head = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    const take = Math.min(chunk.byteLength, size - offset);
    head.set(chunk.subarray(0, take), offset);
    offset += take;
    if (offset >= size) {
      break;
    }
  }
  return head;
}

export type ReferenceInlineResult =
  /** The link delivered a real image: hand the provider these bytes. */
  | { kind: "inline"; data: Buffer; mimeType: string }
  /**
   * Leave the reference as it is: not a public link (data URI, already
   * inlined own file), or verified media we do not inline (a video or audio
   * file, an image over the upload cap). The provider fetches it.
   */
  | {
      kind: "keep";
      reason: "not-http" | "verified-link";
      mediaKind?: ReferenceMediaKind;
      resolvedUrl?: string;
    }
  /** No media behind the link: refuse before the provider call. */
  | {
      kind: "refused";
      mediaKind: ReferenceMediaKind;
      failure: Extract<ReferenceProbeResult, { usable: false }>;
    };

/**
 * Load a third-party reference link ourselves (SSRF-guarded, fixture-aware
 * fetchImpl, fetch-url's download deadline) and check it is the media it
 * should be (see the file header). Cloud-drive share links rewrite to their
 * direct download URL, and an HTML share page for an image follows its
 * og:image / twitter:image preview once through the same guard. A specific
 * header type decides the kind checked; a generic or missing one falls back
 * to `expected`.
 */
export async function inlineExternalReference(params: {
  url: string;
  fetchImpl: typeof globalThis.fetch;
  expected: ReferenceMediaKind;
  allowSharePageFollow?: boolean;
}): Promise<ReferenceInlineResult> {
  const { url, fetchImpl, expected, allowSharePageFollow = true } = params;
  if (!/^https?:\/\//i.test(url)) {
    return { kind: "keep", reason: "not-http" };
  }
  const parsedUrl = URL.parse(url);
  const fetchUrl = directShareMediaUrl(parsedUrl)?.href ?? url;
  const host = hostOf(fetchUrl);
  const refused = (
    mediaKind: ReferenceMediaKind,
    failure: Omit<
      Extract<ReferenceProbeResult, { usable: false }>,
      "usable" | "host"
    >,
  ): ReferenceInlineResult => ({
    kind: "refused",
    mediaKind,
    failure: { usable: false, host, ...failure },
  });
  const signal = AbortSignal.timeout(DIRECT_FILE_DEADLINE_MS);
  let response: Response | null;
  let guardRefusal: string | null = null;
  try {
    response = await fetchPublicUrl(
      fetchUrl,
      fetchImpl,
      { method: "GET", signal },
      (outcome) => {
        guardRefusal = outcome.refusal;
      },
    );
  } catch {
    return refused(expected, {
      reason: "unreachable",
      status: null,
      contentType: null,
      probeStage: "fetch-error",
      ...(signal.aborted && { deadlineExceeded: true }),
    });
  }
  if (!response) {
    return refused(expected, {
      reason: "unreachable",
      status: null,
      contentType: null,
      probeStage: "public-url-guard",
      guardRefusal,
      ...(signal.aborted && { deadlineExceeded: true }),
    });
  }
  const contentType =
    response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ??
    null;
  if (!response.ok) {
    void response.body?.cancel().catch(() => undefined);
    return refused(expected, {
      reason: "unreachable",
      status: response.status,
      contentType,
      probeStage: "http-status",
    });
  }
  const declaredKind = headerMediaKind(contentType);
  if (
    declaredKind === null &&
    contentType !== null &&
    !GENERIC_CONTENT_TYPES.has(contentType)
  ) {
    if (
      expected === "image" &&
      allowSharePageFollow &&
      isHtmlReferenceContentType(contentType)
    ) {
      const pageUrl = URL.parse(response.url || fetchUrl) ?? parsedUrl;
      if (pageUrl) {
        let htmlBytes: Uint8Array | null = null;
        try {
          htmlBytes = await readPrefix(response, PAGE_IMAGE_SCAN_BYTES);
        } catch {
          htmlBytes = null;
        }
        const previewUrl = htmlBytes
          ? sharePageImageUrl(htmlBytes, pageUrl)
          : null;
        if (previewUrl) {
          const followed = await inlineExternalReference({
            url: previewUrl.href,
            fetchImpl,
            expected: "image",
            allowSharePageFollow: false,
          });
          if (followed.kind !== "refused") {
            return followed;
          }
        }
      }
    } else {
      void response.body?.cancel().catch(() => undefined);
    }
    return refused(expected, {
      reason: "notMedia",
      status: response.status,
      contentType,
      probeStage: "content-type",
    });
  }
  const mediaKind = declaredKind ?? expected;
  const notMedia = (): ReferenceInlineResult =>
    refused(mediaKind, {
      reason: "notMedia",
      status: response.status,
      contentType,
      probeStage: "magic-bytes",
    });

  if (mediaKind !== "image") {
    // Video and audio stay links (large, and providers stream them): check
    // the container from the first bytes only.
    let head: Uint8Array;
    try {
      head = await readPrefix(response, SIGNATURE_BYTES);
    } catch {
      return refused(mediaKind, {
        reason: "unreachable",
        status: response.status,
        contentType,
        probeStage: "body",
        ...(signal.aborted && { deadlineExceeded: true }),
      });
    }
    return hasMediaSignature(head, mediaKind)
      ? {
          kind: "keep",
          reason: "verified-link",
          mediaKind,
          ...(fetchUrl !== url && { resolvedUrl: fetchUrl }),
        }
      : notMedia();
  }

  let body: Awaited<ReturnType<typeof readBoundedBody>>;
  try {
    body = await readBoundedBody(response, MAX_UPLOAD_BYTES);
  } catch {
    return refused(mediaKind, {
      reason: "unreachable",
      status: response.status,
      contentType,
      probeStage: "body",
      ...(signal.aborted && { deadlineExceeded: true }),
    });
  }
  if (body.tooLarge) {
    // Too large to inline: a real image stays a link the provider fetches.
    return hasMediaSignature(body.head, "image")
      ? {
          kind: "keep",
          reason: "verified-link",
          mediaKind,
          ...(fetchUrl !== url && { resolvedUrl: fetchUrl }),
        }
      : notMedia();
  }
  const mimeType = sniffReferenceImageType(body.data);
  if (!mimeType) {
    return notMedia();
  }
  return {
    kind: "inline",
    data: Buffer.from(
      body.data.buffer,
      body.data.byteOffset,
      body.data.byteLength,
    ),
    mimeType,
  };
}

/**
 * Prepare one reference for dispatch: own files and data URIs pass through,
 * a third-party image link becomes bytes, verified video/audio (and images
 * over the upload cap) stay links, and a link without that media is refused
 * and counted (the provider is never called, nothing of ours failed).
 */
export async function prepareExternalReference(params: {
  url: string;
  expected: ReferenceMediaKind;
  fetchImpl: typeof globalThis.fetch;
  logger: EndpointLogger;
  logTag: "ImageGen" | "VideoGen";
  model: string;
  provider: string;
}): Promise<
  | { usable: true; source: ResolvedMediaSource }
  | { usable: false; failure: Extract<ReferenceProbeResult, { usable: false }> }
> {
  const { url, expected, fetchImpl, logger, logTag, model, provider } = params;
  const result = await inlineExternalReference({ url, fetchImpl, expected });
  const tool = logTag === "ImageGen" ? "generate-image" : "generate-video";
  if (result.kind === "inline") {
    logger.debug(`[${logTag}] Third-party reference link sent as bytes`, {
      host: hostOf(url),
      mimeType: result.mimeType,
      bytes: result.data.byteLength,
    });
    return {
      usable: true,
      source: { kind: "bytes", mimeType: result.mimeType, data: result.data },
    };
  }
  if (result.kind === "keep") {
    const keptUrl = result.resolvedUrl ?? url;
    if (result.reason !== "not-http") {
      logger.debug(`[${logTag}] Third-party reference link verified`, {
        host: hostOf(keptUrl),
        mediaKind: result.mediaKind ?? null,
      });
    }
    return { usable: true, source: { kind: "remote", url: keptUrl } };
  }
  const { failure, mediaKind } = result;
  if (failure.guardRefusal === UNKNOWN_HOST_REFUSAL) {
    logger.info(OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN, {
      tool,
      host: failure.host,
      model,
      provider,
    });
    return { usable: false, failure };
  }
  logger.info(OperationalOutcome.REFERENCE_LINK_NOT_MEDIA, {
    tool,
    model,
    provider,
    mediaKind,
    reason: failure.reason,
    host: failure.host,
    status: failure.status,
    contentType: failure.contentType,
    probeStage: failure.probeStage,
    guardRefusal: failure.guardRefusal ?? null,
  });
  return { usable: false, failure };
}
