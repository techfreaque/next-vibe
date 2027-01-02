import "server-only";

import type { Experimental_DownloadFunction } from "ai";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import {
  fetchPublicUrl,
  PRIVATE_ADDRESS_REFUSAL,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
} from "next-vibe/realtime/core/proxy-timing";

import { createFixtureFetch } from "../../ai-stream/testing/fetch-cache";
import { maxPreUploadBytes } from "../../chat/uploads/constants";
import { scopedTranslation } from "../../i18n";
import {
  type BotChallengeMarker,
  botChallengeMarker,
} from "../../tools/fetch-url-content/direct-first";
import { joinInTurns } from "./join-in-turns";
import { describeOwnMediaPath } from "./remote-media-reference";

export type FixtureDownloadEvidence = {
  disposition:
    | "provider-url"
    | "request"
    | "response"
    | "policy-refusal"
    | "http-failure"
    | "transport-failure"
    | "empty"
    | "too-large"
    | "downloaded";
  status?: number;
  mimeType?: string;
  byteLength?: number;
  /** Declared response size when available, even if the transfer breaks. */
  declaredByteLength?: number;
  transportStage?: "url-check" | "headers" | "body";
  /** Hop that was in progress when the transfer stopped, without its path. */
  transportHost?: string;
  transportHop?: number;
  callerAborted?: boolean;
  redirectHops?: number;
  terminalOwnPathKind?: ReturnType<typeof describeOwnMediaPath>["ownPathKind"];
  policyReason?: string;
  edgeRequestId?: string | null;
  edgeTimingNode?: ReturnType<typeof readEdgeTimingHeader>;
  container?: "iso-bmff" | "ebml" | "empty" | "unrecognized";
  /** Host of the requested media URL (public host, never the path). */
  host?: string;
  /** Time from the first request until the download settled. */
  elapsedMs?: number;
  /** The caller's media budget ran out before the host answered. */
  deadlineFired?: boolean;
  /**
   * Start of a foreign host's plain-text refusal: an expired signed link
   * ("URL signature expired") or a block of our fetcher (prod 2026-12-18
   * 3p4TDdNrl95ttPbo: an Instagram CDN link answered 403 text/plain).
   */
  failureBodyStart?: string;
  /**
   * The host answered with a bot challenge (Cloudflare `cf-mitigated:
   * challenge`): it serves the file only to a browser that runs its script,
   * whatever our request headers say (prod 2026-12-19 3p4TDdNrl95ttPbo:
   * a wallpaperflare.com link answered 403 text/html; a browser user agent
   * gets the same challenge).
   */
  botChallenge?: true;
  /** The feature of the page that proves the challenge when the status was 200. */
  challengeMarker?: Exclude<BotChallengeMarker, "access-denied">;
  /** Host of every redirect target, in order (hosts only, never paths). */
  redirectHosts?: string[];
  /**
   * A redirect went to a sign-in page: the file is not shared publicly
   * (prod 2026-12-18 euhBY_Qjz6gxBvzM: a Google Drive link ran out of
   * redirects on its way to the Google sign-in).
   */
  signInRequired?: true;
  /** The URL answered an HTML share page; this download is the image it named. */
  sharePageFollowed?: true;
};

/** Keep the diagnostic fields needed to distinguish a rejected link from a failed transfer. */
export function visionDownloadFailureEvidence(
  evidence: FixtureDownloadEvidence,
): {
  disposition: FixtureDownloadEvidence["disposition"];
  status: number | null;
  host: string | null;
  htmlResponse: boolean;
  terminalOwnPathKind: FixtureDownloadEvidence["terminalOwnPathKind"];
  redirectHops: number | undefined;
  transportStage: FixtureDownloadEvidence["transportStage"];
  challengeMarker: FixtureDownloadEvidence["challengeMarker"];
  deadlineFired: boolean | undefined;
  byteLength: number | undefined;
  declaredByteLength: number | undefined;
  elapsedMs: number | undefined;
  policyReason: string | undefined;
} {
  return {
    disposition: evidence.disposition,
    status: evidence.status ?? null,
    host: evidence.host ?? null,
    htmlResponse: evidence.mimeType === "text/html",
    terminalOwnPathKind: evidence.terminalOwnPathKind,
    redirectHops: evidence.redirectHops,
    transportStage: evidence.transportStage,
    challengeMarker: evidence.challengeMarker,
    deadlineFired: evidence.deadlineFired,
    byteLength: evidence.byteLength,
    declaredByteLength: evidence.declaredByteLength,
    elapsedMs: evidence.elapsedMs,
    // The guard's own fixed sentence, no address in it.
    policyReason: evidence.policyReason,
  };
}

export function visionDownloadFailureMessage(
  evidence: FixtureDownloadEvidence,
  fallback: TranslatedKeyType,
  locale: CountryLanguage,
): TranslatedKeyType {
  if (
    evidence.disposition === "http-failure" &&
    (evidence.status === 401 || evidence.status === 403)
  ) {
    return scopedTranslation.scopedT(locale).t("media.remoteAccessDenied");
  }
  if (evidence.policyReason === PRIVATE_ADDRESS_REFUSAL) {
    return scopedTranslation.scopedT(locale).t("media.remotePrivateAddress");
  }
  if (evidence.policyReason === UNKNOWN_HOST_REFUSAL && evidence.host) {
    return scopedTranslation
      .scopedT(locale)
      .t("media.remoteHostUnknown", { host: evidence.host });
  }
  return fallback;
}

/** Statuses a foreign CDN answers with an HTML page when it blocks fetchers. */
const FOREIGN_BLOCK_STATUSES: ReadonlySet<number> = new Set([403, 471]);

/**
 * Another site refused our download: a bot challenge, or an HTML refusal page
 * instead of the file. Nothing we send loads it, so every describe tool counts
 * it and tells the user the site blocks downloads. Our own hosts never match.
 */
export function isBlockedByForeignHost(
  evidence: FixtureDownloadEvidence,
  requestedOwnPathKind: ReturnType<typeof describeOwnMediaPath>["ownPathKind"],
): boolean {
  if (requestedOwnPathKind !== null || evidence.terminalOwnPathKind) {
    return false;
  }
  return (
    evidence.botChallenge === true ||
    (evidence.disposition === "http-failure" &&
      evidence.status !== undefined &&
      FOREIGN_BLOCK_STATUSES.has(evidence.status) &&
      evidence.mimeType === "text/html")
  );
}

/** Hosts whose pages are sign-in forms: a media link redirected there is private. */
const SIGN_IN_HOSTS: ReadonlySet<string> = new Set([
  "accounts.google.com",
  "login.live.com",
  "login.microsoftonline.com",
]);

/** Evidence fields for the redirect chain of one download. */
export function redirectEvidence(
  redirectHosts: string[] | undefined,
): Pick<FixtureDownloadEvidence, "redirectHosts" | "signInRequired"> {
  if (!redirectHosts || redirectHosts.length === 0) {
    return {};
  }
  return {
    redirectHosts,
    ...(redirectHosts.some((host) => SIGN_IN_HOSTS.has(host.toLowerCase()))
      ? { signInRequired: true as const }
      : {}),
  };
}

/** Bytes of a refusal body read for evidence. */
const FAILURE_BODY_EVIDENCE_BYTES = 160;

/** First line-collapsed characters of a foreign text/plain refusal. */
async function readFailureBodyStart(
  response: Response,
): Promise<string | undefined> {
  const reader = response.body?.getReader();
  if (!reader) {
    return undefined;
  }
  try {
    const { value } = await reader.read();
    if (!value) {
      return undefined;
    }
    const text = new TextDecoder()
      .decode(value.subarray(0, FAILURE_BODY_EVIDENCE_BYTES))
      .replaceAll(/\s+/g, " ")
      .trim()
      .slice(0, 120);
    return text || undefined;
  } catch {
    return undefined;
  } finally {
    void reader.cancel().catch(() => undefined);
  }
}

function reportedMediaType(value: string | undefined): string | undefined {
  const mimeType = value?.split(";", 1)[0]?.trim().toLowerCase();
  if (!mimeType) {
    return undefined;
  }
  switch (mimeType) {
    case "image/avif":
    case "image/gif":
    case "image/jpeg":
    case "image/png":
    case "image/webp":
    case "video/mp4":
    case "video/webm":
    case "video/quicktime":
    case "video/mpeg":
    case "video/x-matroska":
    case "application/octet-stream":
    case "application/json":
    case "text/html":
    case "text/plain":
      return mimeType;
    default:
      return "other";
  }
}

function mediaContainer(
  data: Uint8Array,
): FixtureDownloadEvidence["container"] {
  if (data.byteLength === 0) {
    return "empty";
  }
  const header = Buffer.from(
    data.buffer,
    data.byteOffset,
    Math.min(8, data.byteLength),
  );
  if (header.length === 8 && header.toString("latin1", 4, 8) === "ftyp") {
    return "iso-bmff";
  }
  if (header.toString("hex", 0, 4) === "1a45dfa3") {
    return "ebml";
  }
  return "unrecognized";
}

/** Leading bytes kept from an oversized body: enough for every signature. */
const BODY_HEAD_BYTES = 64;

export async function readBoundedBody(
  response: Response,
  maxBytes: number,
): Promise<
  | {
      tooLarge: true;
      byteLength: number;
      /** The size the server stated, when it did: reading stops at the limit. */
      declaredByteLength: number | null;
      /** First bytes of the body (container signatures). */
      head: Uint8Array;
    }
  | { tooLarge: false; data: Buffer<ArrayBuffer> }
> {
  const reader = response.body?.getReader();
  if (!reader) {
    return { tooLarge: false, data: Buffer.alloc(0) };
  }
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      byteLength += value.byteLength;
      if (byteLength > maxBytes) {
        await reader.cancel().catch(() => undefined);
        const head = chunks[0] ?? value;
        return {
          tooLarge: true,
          byteLength,
          declaredByteLength:
            Number(response.headers.get("content-length")) || null,
          head: head.subarray(0, BODY_HEAD_BYTES),
        };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return { tooLarge: false, data: await joinInTurns(chunks, byteLength) };
}

/**
 * AI SDK `experimental_download` bound to the fixture chain.
 *
 * When a prompt carries a media URL the model can't take by reference
 * (e.g. video/mp4 on OpenRouter, an image URL without an extension), the AI
 * SDK downloads it itself with the GLOBAL fetch — a live external call that
 * escapes record/replay. Routing the download through createFixtureFetch keeps
 * it on the same scope/ordinal chain as the model call, and through
 * fetchPublicUrl so untrusted /v1 URLs cannot reach local files or internal
 * hosts. URLs the model accepts natively are passed through untouched (null =
 * keep the URL).
 */
export function createFixtureDownload(
  toolExecutionContext: ToolExecutionContext,
  logger: EndpointLogger,
  observe?: (evidence: FixtureDownloadEvidence) => void,
): Experimental_DownloadFunction {
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  return async (requests) => {
    const results: Array<{
      data: Uint8Array;
      mediaType: string | undefined;
    } | null> = [];
    // Sequential: fixture ordinals replay by position.
    for (const { url, isUrlSupportedByModel } of requests) {
      if (isUrlSupportedByModel) {
        observe?.({ disposition: "provider-url" });
        results.push(null);
        continue;
      }
      observe?.({ disposition: "request" });
      const response = await fetchPublicUrl(url.href, fetchImpl, {
        signal: toolExecutionContext.abortSignal,
      });
      if (!response) {
        observe?.({ disposition: "policy-refusal" });
        results.push(null);
        continue;
      }
      const mediaType = response.headers.get("content-type") ?? undefined;
      const status = response.status;
      const mimeType = observe ? reportedMediaType(mediaType) : undefined;
      if (!response.ok) {
        void response.body?.cancel().catch(() => undefined);
        // Let the model/provider report the unreachable URL itself
        observe?.({ disposition: "provider-url", status, mimeType });
        results.push(null);
        continue;
      }
      observe?.({ disposition: "response", status, mimeType });
      const bodyResult = await readBoundedBody(response, MAX_UPLOAD_BYTES);
      if (bodyResult.tooLarge) {
        observe?.({
          disposition: "too-large",
          status,
          mimeType,
          byteLength: bodyResult.byteLength,
        });
        results.push(null);
        continue;
      }
      const data = bodyResult.data;
      observe?.({
        disposition: "downloaded",
        status,
        mimeType,
        byteLength: data.byteLength,
        container: mediaContainer(data),
      });
      results.push({ data, mediaType });
    }
    return results;
  };
}

type VisionMediaDownload =
  | {
      ok: true;
      data: Uint8Array;
      mediaType?: string;
      evidence: FixtureDownloadEvidence;
    }
  | { ok: false; evidence: FixtureDownloadEvidence };

/** Load external media once through the public URL guard and fixture chain.
 * Both vision attempts receive the same bytes. Provider adapters never have
 * to resolve an unverified URL or fetch one that the guard refused. */
export async function downloadVisionMedia(
  url: URL,
  toolExecutionContext: ToolExecutionContext,
  logger: EndpointLogger,
  /** Share of the tool's budget the media host gets. A host that has not
   * delivered the file by then is a dead transfer for this call; without it
   * a silent host held the whole endpoint deadline and the tool answered
   * "internal error" while the transfer kept running (prod c211f238,
   * 2026-12-11 21:21-21:23: three image-host requests got no headers for
   * over two minutes). */
  options: { deadlineMs?: number } = {},
): Promise<VisionMediaDownload> {
  const fetchImpl = createFixtureFetch(toolExecutionContext, logger);
  let transportStage: "url-check" | "headers" | "body" = "url-check";
  let transportHost = url.hostname;
  let transportHop = -1;
  let bodyProgress:
    | Pick<
        FixtureDownloadEvidence,
        "status" | "mimeType" | "declaredByteLength"
      >
    | undefined;
  let byteLength = 0;
  const startedAt = performance.now();
  const host = url.hostname;
  const deadline = new AbortController();
  const deadlineTimer =
    options.deadlineMs === undefined
      ? undefined
      : setTimeout(() => deadline.abort(), options.deadlineMs);
  const signal = combineAbortSignals([
    toolExecutionContext.abortSignal,
    deadline.signal,
  ]);
  const settled = (): { host: string; elapsedMs: number } => ({
    host,
    elapsedMs: Math.round(performance.now() - startedAt),
  });
  try {
    let redirectHops: number | undefined;
    let policyReason: string | undefined;
    let terminalOwnPathKind: FixtureDownloadEvidence["terminalOwnPathKind"];
    let redirectHosts: string[] | undefined;
    const response = await fetchPublicUrl(
      url.href,
      fetchImpl,
      { signal },
      (outcome) => {
        redirectHops = outcome.redirectHops;
        policyReason = outcome.refusal ?? undefined;
        redirectHosts = outcome.redirectHosts;
        terminalOwnPathKind = describeOwnMediaPath(
          URL.parse(outcome.finalUrl ?? ""),
        ).ownPathKind;
      },
      undefined,
      (progress) => {
        if (progress.stage === "start") {
          transportStage = "url-check";
          transportHost = progress.host ?? host;
          transportHop += 1;
        } else {
          transportStage = "headers";
        }
      },
    );
    if (!response) {
      return {
        ok: false,
        evidence: {
          disposition: "policy-refusal",
          redirectHops,
          policyReason,
          ...redirectEvidence(redirectHosts),
          ...settled(),
        },
      };
    }
    const mediaType = response.headers.get("content-type") ?? undefined;
    const headers = {
      status: response.status,
      mimeType: reportedMediaType(mediaType),
      redirectHops,
      ...redirectEvidence(redirectHosts),
    };
    if (!response.ok) {
      // Our own hosts answer with receipts below; only a foreign host's
      // plain-text refusal says why it refused us.
      let failureBodyStart: string | undefined;
      if (!terminalOwnPathKind && headers.mimeType === "text/plain") {
        failureBodyStart = await readFailureBodyStart(response);
      } else {
        void response.body?.cancel().catch(() => undefined);
      }
      const timing = response.headers.get("server-timing");
      const botChallenge =
        !terminalOwnPathKind &&
        response.headers.get("cf-mitigated") === "challenge";
      return {
        ok: false,
        evidence: {
          disposition: "http-failure",
          ...headers,
          ...(failureBodyStart && { failureBodyStart }),
          ...(botChallenge && { botChallenge: true }),
          ...(terminalOwnPathKind && {
            terminalOwnPathKind,
            edgeRequestId: readEdgeRequestTimingHeader(timing),
            edgeTimingNode: readEdgeTimingHeader(timing),
          }),
          ...settled(),
        },
      };
    }
    transportStage = "body";
    const rawLength = response.headers.get("content-length");
    const declaredByteLength = rawLength === null ? NaN : Number(rawLength);
    bodyProgress = {
      status: headers.status,
      mimeType: headers.mimeType,
      declaredByteLength:
        Number.isSafeInteger(declaredByteLength) && declaredByteLength >= 0
          ? declaredByteLength
          : undefined,
    };
    const reader = response.body?.getReader();
    if (!reader) {
      return {
        ok: false,
        evidence: { disposition: "empty", ...headers, ...settled() },
      };
    }
    // A video is shrunk before it reaches the model, so its link may be as
    // large as a stored one. Images and audio go out as they are.
    const maxBytes = mediaType?.toLowerCase().startsWith("video/")
      ? maxPreUploadBytes(mediaType)
      : MAX_UPLOAD_BYTES;
    const chunks: Uint8Array[] = [];
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        byteLength += value.byteLength;
        if (byteLength > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return {
            ok: false,
            evidence: {
              disposition: "too-large",
              ...headers,
              byteLength,
              ...settled(),
            },
          };
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
    if (byteLength === 0) {
      return {
        ok: false,
        evidence: { disposition: "empty", ...headers, ...settled() },
      };
    }
    const data = await joinInTurns(chunks, byteLength);
    // Some hosts answer their browser check with 200 instead of 403. It is
    // the same block: the caller must hear that, not "no image at that link".
    // Only a named feature of a check counts; any other page stays a page, and
    // our own hosts never match.
    const challengeMarker =
      !terminalOwnPathKind && headers.mimeType === "text/html"
        ? botChallengeMarker(data.toString("utf8"))
        : null;
    if (challengeMarker && challengeMarker !== "access-denied") {
      return {
        ok: false,
        evidence: {
          disposition: "policy-refusal",
          policyReason: "Host answered a browser check instead of the file",
          ...headers,
          byteLength,
          botChallenge: true,
          challengeMarker,
          ...settled(),
        },
      };
    }
    const evidence: FixtureDownloadEvidence = {
      disposition: "downloaded",
      ...headers,
      byteLength,
      container: mediaContainer(data),
      ...settled(),
    };
    return { ok: true, data, mediaType, evidence };
  } catch {
    return {
      ok: false,
      evidence: {
        disposition: "transport-failure",
        transportStage,
        transportHost,
        transportHop,
        callerAborted: toolExecutionContext.abortSignal.aborted,
        deadlineFired:
          deadline.signal.aborted && !toolExecutionContext.abortSignal.aborted,
        ...(bodyProgress && { ...bodyProgress, byteLength }),
        ...settled(),
      },
    };
  } finally {
    clearTimeout(deadlineTimer);
  }
}
