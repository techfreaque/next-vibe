/**
 * Third Fetch URL lane: our own server fetches the page when both scraper
 * lanes failed at the supplier without a verified site status (prod
 * 01WZYSiY / mW-EEw416 / aBqiM7oj 2026-12-09..10: Scrappey deadlines,
 * CODE-0004/0031/0059/0002 on both lanes while the target was up).
 *
 * - Every hop (robots.txt and the page, every redirect) goes through the
 *   SSRF guard `fetchPublicUrl`, which resolves and pins public addresses.
 * - No cookies, no credentials, an honest user agent naming this fetcher.
 * - robots.txt is respected per RFC 9309: a disallowed path, or a robots.txt
 *   the site cannot serve (5xx, unreachable), means no fetch.
 * - The whole lane shares one deadline handed in by the caller (what is
 *   left of the scraper budget), and the body is bounded.
 */

import "server-only";

import { createHash } from "node:crypto";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import {
  fetchPublicUrl,
  PRIVATE_ADDRESS_REFUSAL,
  type PublicUrlCheckProgress,
  REDIRECT_LIMIT_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";

import { extractPdfTextInWorker } from "../../ai-stream/repository/attachments/pdf-text";
import { FETCH_FILE_LIMIT_MB } from "./constants";
import { type BotChallengeMarker, botChallengeMarker } from "./direct-first";
import { GENERIC_TYPES, signatureMimeType } from "./file-signature";
import { hostedFetchBlock } from "./hosted-policy";

/** Product token sites can address in robots.txt. */
export const DIRECT_FETCH_ROBOTS_TOKEN = "unbottled-fetch";

export const DIRECT_FETCH_USER_AGENT = `Mozilla/5.0 (compatible; ${DIRECT_FETCH_ROBOTS_TOKEN}/1.0; +https://unbottled.ai)`;

/** Refuse redirects we can see before handing the input to a remote renderer. */
export async function hostedRenderRedirectBlocked(
  url: string,
  fetchImpl: typeof globalThis.fetch,
): Promise<boolean> {
  let blocked = false;
  try {
    const response = await fetchPublicUrl(
      url,
      fetchImpl,
      {
        method: "HEAD",
        credentials: "omit",
        headers: { "User-Agent": DIRECT_FETCH_USER_AGENT },
        signal: AbortSignal.timeout(3_000),
      },
      ({ refusal }) => {
        blocked ||= refusal === PRIVATE_ADDRESS_REFUSAL;
      },
      (hop) => {
        blocked ||= hostedFetchBlock(hop) !== null;
        return !blocked;
      },
    );
    void response?.body?.cancel().catch(() => undefined);
  } catch {
    // A site may require GET or answer only to the renderer. The original URL
    // and the renderer's reported final URL are still checked separately.
  }
  return blocked;
}

/**
 * Page body cap. The HTML converter handles a 9 MB page within its budget
 * (prod 79dac79a, a Google Drive listing, after ac2a2648b3); larger bodies
 * are refused unread instead of buffered.
 */
export const DIRECT_FETCH_MAX_BYTES = 10 * 1024 * 1024;

/** RFC 9309 2.5: crawlers must parse at least 500 KiB of robots.txt. */
const ROBOTS_MAX_BYTES = 500 * 1024;
const ROBOTS_MAX_AGE_SECONDS = 24 * 60 * 60;
const ROBOTS_CACHE_MAX_ORIGINS = 32;

type CachedRobotsPolicy = {
  expiresAt: number;
} & (
  | { status: 200; policy: string; tag: string; staleUntil: number }
  | { status: 404 | 410 }
);

const robotsPolicyCaches = new WeakMap<
  typeof globalThis.fetch,
  Map<string, CachedRobotsPolicy>
>();

/**
 * Responses (headers) any direct fetch of this process received, per fetch
 * implementation. A robots.txt request that got no headers before its
 * deadline while other sites answered this process proves the site, not our
 * network, stayed silent (prod SEaaXprUZFxMoU8p: robots.txt silent 25 s,
 * the host also never answered from outside).
 */
const directHeadersReceived = new WeakMap<typeof globalThis.fetch, number>();
const robotsRequestPeerStart = new WeakMap<DirectLaneEvidence, number>();

function countDirectHeaders(fetchImpl: typeof globalThis.fetch): void {
  directHeadersReceived.set(
    fetchImpl,
    (directHeadersReceived.get(fetchImpl) ?? 0) + 1,
  );
}

/** Record how many other direct responses arrived while robots.txt was silent. */
function recordRobotsDeadlinePeers(
  fetchImpl: typeof globalThis.fetch,
  evidence: DirectLaneEvidence,
): void {
  const start = robotsRequestPeerStart.get(evidence);
  if (
    start === undefined ||
    evidence.outcome !== "deadline" ||
    evidence.phase !== "robots-request"
  ) {
    return;
  }
  evidence.peerDirectHeadersDuringRobots =
    (directHeadersReceived.get(fetchImpl) ?? 0) -
    start -
    (evidence.robotsHeadersReceived ?? 0);
}

function robotsCacheWindows(
  headers: Headers,
  requestStartedAt: number,
  receivedAt: number,
): { expiresAt: number; staleUntil: number } {
  const directives = (headers.get("cache-control") ?? "").toLowerCase();
  // This is a shared cache. Only reuse complete policies with explicit
  // freshness and no representation varying by request headers.
  if (
    headers.has("vary") ||
    directives.includes('"') ||
    /(?:^|,)\s*(?:no-store|no-cache|private)\s*(?:[=,]|$)/.test(directives)
  ) {
    return { expiresAt: 0, staleUntil: 0 };
  }
  const readAge = (name: string): number | undefined => {
    const matches = directives
      .split(",")
      .map((directive) => directive.trim().split("="))
      .filter(([directive]) => directive === name);
    if (matches.length === 0) {
      return undefined;
    }
    const value = matches[0]?.[1]?.trim() ?? "";
    return matches.length === 1 && /^\d+$/.test(value) ? Number(value) : 0;
  };
  const parseHttpDate = (header: string): number => {
    const value = headers.get(header);
    return value?.endsWith(" GMT") ? Date.parse(value) : Number.NaN;
  };
  const date = parseHttpDate("date");
  const expires = parseHttpDate("expires");
  const explicitAge = readAge("s-maxage") ?? readAge("max-age");
  const freshnessMs = Math.min(
    explicitAge === undefined
      ? expires - (Number.isFinite(date) ? date : receivedAt)
      : explicitAge * 1000,
    ROBOTS_MAX_AGE_SECONDS * 1000,
  );
  const rawAge = headers.get("age") ?? "0";
  if (!Number.isFinite(freshnessMs) || !/^\d+$/.test(rawAge)) {
    return { expiresAt: 0, staleUntil: 0 };
  }
  const apparentAge = Number.isFinite(date) ? receivedAt - date : 0;
  const correctedAge = Number(rawAge) * 1000 + receivedAt - requestStartedAt;
  const age = Math.max(apparentAge, correctedAge);
  const expiresAt = receivedAt + freshnessMs - age;
  const revalidationRequired =
    /(?:^|,)\s*(?:must-revalidate|proxy-revalidate|s-maxage)\s*(?:[=,]|$)/.test(
      directives,
    );
  const staleSeconds = revalidationRequired
    ? 0
    : (readAge("stale-if-error") ?? 0);
  const staleUntil = Math.min(
    expiresAt + staleSeconds * 1000,
    receivedAt + ROBOTS_MAX_AGE_SECONDS * 1000 - age,
  );
  return { expiresAt, staleUntil };
}

/** Every text type but a page: source code, CSV and calendars never end as a list. */
function isPlainTextContentType(mime: string | undefined): boolean {
  return (
    mime === "application/javascript" ||
    // Stream playlists (m3u8) are line-based text under application/ and audio/.
    mime?.endsWith("mpegurl") === true ||
    (mime?.startsWith("text/") === true && mime !== "text/html")
  );
}

export function isJsonContentType(mime: string | undefined): boolean {
  return (
    mime === "application/json" ||
    mime === "application/x-ndjson" ||
    (mime?.startsWith("application/") === true && mime.endsWith("+json"))
  );
}

function isXmlContentType(mime: string | undefined): boolean {
  return (
    mime === "text/xml" ||
    mime === "application/xml" ||
    (mime?.startsWith("application/") === true && mime.endsWith("+xml"))
  );
}

/**
 * Preserve text and structured data as supplied. XHTML still needs page
 * conversion, while converting XML data would strip its fields.
 */
export function skipsHtmlConversion(mime: string | undefined): boolean {
  const normalized = mime?.split(";")[0]?.trim().toLowerCase();
  return (
    isJsonContentType(normalized) ||
    (normalized !== "application/xhtml+xml" && isXmlContentType(normalized)) ||
    normalized === PDF_CONTENT_TYPE ||
    isPlainTextContentType(normalized)
  );
}

export type DirectLaneOutcome =
  | "recovered"
  | "robots-disallowed"
  | "robots-unavailable"
  | "ssrf-refused"
  | "policy-blocked"
  | "http-status"
  | "unsupported-content-type"
  | "too-large"
  | "empty"
  | "bot-challenge"
  | "deadline"
  | "transport-error"
  | "no-budget";

const TLS_CERTIFICATE_CODES = new Set([
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "HOSTNAME_MISMATCH",
  "CERT_REVOKED",
]);

/**
 * Our own fetch refused the site's certificate. The site presents a broken
 * certificate to every client, so this is the site's fault, not a supplier's.
 */
export function isTlsCertificateFailure(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  const code = evidence?.transportError?.code;
  return (
    evidence?.outcome === "transport-error" &&
    code !== null &&
    code !== undefined &&
    TLS_CERTIFICATE_CODES.has(code)
  );
}

/** Log evidence of the direct lane. Never carries the URL or the page. */
type DirectUrlChecks = {
  started: number;
  completed: number;
  lastMs?: number;
  lastDnsOutcome?: Extract<
    PublicUrlCheckProgress,
    { stage: "complete" }
  >["dnsOutcome"];
};

export interface DirectLaneEvidence {
  outcome: DirectLaneOutcome;
  deadlineMs: number;
  elapsedMs: number;
  /** UTC start for comparing this lane with overlapping scraper attempts. */
  startedAt?: string;
  /** Phase reached before the request finished or failed. */
  phase?: "robots-request" | "robots-body" | "target-request" | "target-body";
  robotsStatus?: number | null;
  robotsUsedStalePolicy?: true;
  robotsRedirectHops?: number;
  robotsRequestsStarted?: number;
  robotsHeadersReceived?: number;
  robotsLastRequestMs?: number;
  robotsBodyBytesRead?: number;
  robotsBodyReadMs?: number;
  robotsUrlChecks?: DirectUrlChecks;
  robotsUnavailableReason?: "server-error" | "too-large" | "challenge";
  /**
   * Set on a robots.txt deadline: responses other direct fetches of this
   * process received meanwhile (> 0: our network was answering).
   */
  peerDirectHeadersDuringRobots?: number;
  robotsChallengeMarker?: BotChallengeMarker;
  /** Compare refusals against the same policy revision without logging its text. */
  robotsPolicyTag?: string;
  robotsPolicy?: {
    scope: "product" | "wildcard" | "none";
    decision: "allowed" | "no-match" | "disallow-all" | "disallow-pattern";
    ruleLine?: number;
    ruleLength?: number;
    ruleHasWildcard?: boolean;
    ruleAnchored?: boolean;
  };
  targetRequestsStarted?: number;
  targetHeadersReceived?: number;
  targetLastRequestMs?: number;
  targetResetBeforeRetry?: { elapsedMs: number };
  targetUrlChecks?: DirectUrlChecks;
  status?: number;
  redirectHops?: number;
  bodyBytes?: number;
  bodyBytesRead?: number;
  bodyReadMs?: number;
  bodyDeclaredBytes?: number;
  contentType?: string;
  /**
   * The server sent a generic type and the bytes were checked: "text" was
   * read as plain text, "pdf" as a PDF, "binary" was refused.
   */
  contentSniff?: "text" | "pdf" | "binary";
  /** First four bytes of a binary file whose type nothing names, in hex. */
  contentMagic?: string;
  challengeMarker?: BotChallengeMarker;
  refusal?: string;
  /**
   * Why our own fetch threw: error name and system code only (prod
   * 93094846, 12-11 17:55: "transport-error" after 14 ms said nothing).
   */
  transportError?: { name: string; code: string | null };
}

/** A reset while reading robots.txt left that policy unresolved. */
export function isRobotsPolicyReset(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "transport-error" &&
    evidence.transportError?.code === "ECONNRESET" &&
    (evidence.phase === "robots-request" || evidence.phase === "robots-body")
  );
}

/**
 * Our own fetch established that the page must not be read by any lane: a
 * redirect led to a restricted page, or the host (or a redirect) is an
 * internal address. A robots.txt that redirects somewhere restricted says
 * nothing about the page itself.
 */
export function targetRefusedByPolicy(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  if (evidence?.outcome === "policy-blocked") {
    return true;
  }
  return (
    evidence?.outcome === "ssrf-refused" &&
    evidence.refusal === PRIVATE_ADDRESS_REFUSAL &&
    (evidence.phase === "target-request" || !evidence.robotsRedirectHops)
  );
}

export type DirectLaneResult =
  | {
      ok: true;
      html: string;
      currentUrl: string;
      statusCode: number;
      evidence: DirectLaneEvidence;
    }
  | { ok: false; evidence: DirectLaneEvidence };

interface RobotsGroup {
  agents: string[];
  rules: { allow: boolean; pattern: string; line: number }[];
}

function parseRobots(text: string): RobotsGroup[] {
  const groups: RobotsGroup[] = [];
  let current: RobotsGroup | undefined;
  let lastWasAgent = false;
  for (const [index, rawLine] of text.split(/\r\n|\r|\n/).entries()) {
    const line = rawLine.replace(/#.*$/, "").trim();
    const separator = line.indexOf(":");
    if (separator <= 0) {
      continue;
    }
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    if ((key === "allow" || key === "disallow") && current) {
      // An empty Disallow allows everything; it adds no rule.
      if (value !== "") {
        current.rules.push({
          allow: key === "allow",
          pattern: value,
          line: index + 1,
        });
      }
    }
    lastWasAgent = false;
  }
  return groups;
}

function ruleMatches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith("$");
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const source = body
    .split("*")
    .map((part) => part.replaceAll(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${source}${anchored ? "$" : ""}`).test(path);
}

/**
 * RFC 9309 matching: the groups naming our token (else `*`) apply, the
 * longest matching rule wins, and Allow wins a tie.
 */
export function robotsAllows(
  robotsTxt: string,
  token: string,
  pathWithQuery: string,
): boolean {
  const { decision } = robotsDecision(robotsTxt, token, pathWithQuery);
  return decision === "allowed" || decision === "no-match";
}

function robotsDecision(
  robotsTxt: string,
  token: string,
  pathWithQuery: string,
): NonNullable<DirectLaneEvidence["robotsPolicy"]> {
  if (pathWithQuery === "/robots.txt") {
    return { scope: "none", decision: "allowed" };
  }
  const groups = parseRobots(robotsTxt);
  const ownToken = token.toLowerCase();
  const own = groups.filter((group) => group.agents.includes(ownToken));
  const applicable =
    own.length > 0 ? own : groups.filter((group) => group.agents.includes("*"));
  const scope =
    own.length > 0 ? "product" : applicable.length > 0 ? "wildcard" : "none";
  let best: RobotsGroup["rules"][number] | undefined;
  for (const { rules } of applicable) {
    for (const rule of rules) {
      if (!ruleMatches(rule.pattern, pathWithQuery)) {
        continue;
      }
      const length = rule.pattern.length;
      if (
        !best ||
        length > best.pattern.length ||
        (length === best.pattern.length && rule.allow && !best.allow)
      ) {
        best = rule;
      }
    }
  }
  if (!best) {
    return { scope, decision: "no-match" };
  }
  if (best.allow) {
    return { scope, decision: "allowed" };
  }
  return {
    scope,
    decision: best.pattern === "/" ? "disallow-all" : "disallow-pattern",
    ruleLine: best.line,
    ruleLength: best.pattern.length,
    ruleHasWildcard: best.pattern.includes("*"),
    ruleAnchored: best.pattern.endsWith("$"),
  };
}

export async function readBoundedResponse(
  response: Response,
  maxBytes: number,
  onBytesRead?: (bytes: number) => void,
): Promise<
  { tooLarge: true; bytes: number } | { tooLarge: false; data: Uint8Array }
> {
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    onBytesRead?.(0);
    await response.body?.cancel().catch(() => undefined);
    return { tooLarge: true, bytes: declared };
  }
  const reader = response.body?.getReader();
  if (!reader) {
    onBytesRead?.(0);
    return { tooLarge: false, data: new Uint8Array(0) };
  }
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { tooLarge: true, bytes };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
    onBytesRead?.(bytes);
  }
  const data = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { tooLarge: false, data };
}

async function readDirectBody(
  response: Response,
  maxBytes: number,
  evidence: DirectLaneEvidence,
  kind: "robots" | "target",
): ReturnType<typeof readBoundedResponse> {
  const startedAt = performance.now();
  const bytesKey = kind === "robots" ? "robotsBodyBytesRead" : "bodyBytesRead";
  const durationKey = kind === "robots" ? "robotsBodyReadMs" : "bodyReadMs";
  try {
    return await readBoundedResponse(response, maxBytes, (bytes) => {
      evidence[bytesKey] = bytes;
    });
  } finally {
    evidence[durationKey] = Math.round(performance.now() - startedAt);
  }
}

const PDF_CONTENT_TYPE = "application/pdf";

/**
 * How the page reader treats a body of this content type: read it as text,
 * let its bytes decide (a generic type only says the server does not know
 * it), or refuse it as a file to download with saveTo. One
 * rule for public pages and the caller's own storage files.
 */
export function readableContentKind(
  mime: string | undefined,
): "text" | "pdf" | "sniff" | "unsupported" {
  if (!mime) {
    return "text";
  }
  if (GENERIC_TYPES.has(mime)) {
    return "sniff";
  }
  if (mime === PDF_CONTENT_TYPE) {
    return "pdf";
  }
  return mime === "text/html" ||
    mime === "application/xhtml+xml" ||
    skipsHtmlConversion(mime)
    ? "text"
    : "unsupported";
}

/** An unreadable or image-only PDF still has the download path. */
export async function readPdfPage(data: Uint8Array): Promise<string | null> {
  const parsed = await extractPdfTextInWorker(data).catch(() => null);
  return parsed?.kind === "text" && parsed.text ? parsed.text : null;
}

/**
 * Bytes that are text: valid UTF-8 with no NUL and almost no other control
 * characters (tab, newline, carriage return and form feed are text).
 */
export function looksLikeText(data: Uint8Array): boolean {
  if (data.byteLength === 0) {
    return false;
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    return false;
  }
  let control = 0;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    if (code === 0) {
      return false;
    }
    if (code < 32 && code !== 9 && code !== 10 && code !== 13 && code !== 12) {
      control++;
    }
  }
  return control / text.length < 0.01;
}

export function decodeBody(
  data: Uint8Array,
  contentType: string | null,
): string {
  const charset = /charset=["']?([\w-]+)/i.exec(contentType ?? "")?.[1];
  try {
    return new TextDecoder(charset ?? "utf-8").decode(data);
  } catch {
    return new TextDecoder("utf-8").decode(data);
  }
}

function isAbort(error: Error): boolean {
  return error.name === "AbortError" || error.name === "TimeoutError";
}

/**
 * What a body under a generic type is by its bytes: a PDF or text the reader
 * opens, else the file type they name (null: unknown). GitHub raw and file
 * proxies serve all of these as `application/octet-stream`.
 */
export function sniffBody(
  data: Uint8Array,
): { read: "pdf" | "text" } | { read: null; mime: string | null } {
  const mime = signatureMimeType(data);
  // A PDF can be pure ASCII, so its signature decides before the text check.
  if (mime === PDF_CONTENT_TYPE) {
    return { read: "pdf" };
  }
  return looksLikeText(data) ? { read: "text" } : { read: null, mime };
}

/**
 * Fetch `url` from this server under one deadline: robots.txt first, then
 * the page. Only a 2xx readable page counts as recovered.
 */
export async function fetchDirect(
  url: string,
  fetchImpl: typeof globalThis.fetch,
  deadlineMs: number,
  /** Another lane settled the call: stop asking the site. */
  cancel?: AbortSignal,
): Promise<DirectLaneResult> {
  const startedAt = performance.now();
  const evidence: DirectLaneEvidence = {
    outcome: "transport-error",
    deadlineMs,
    elapsedMs: 0,
    startedAt: new Date().toISOString(),
  };
  const finish = (
    outcome: DirectLaneOutcome,
  ): { ok: false; evidence: DirectLaneEvidence } => {
    evidence.outcome = outcome;
    evidence.elapsedMs = Math.round(performance.now() - startedAt);
    recordRobotsDeadlinePeers(fetchImpl, evidence);
    return { ok: false, evidence };
  };
  const target = URL.parse(url);
  if (!target) {
    return finish("ssrf-refused");
  }
  const deadline = AbortSignal.timeout(deadlineMs);
  const signal = cancel ? combineAbortSignals([deadline, cancel]) : deadline;
  const init: RequestInit = {
    signal,
    credentials: "omit",
    headers: {
      "User-Agent": DIRECT_FETCH_USER_AGENT,
      Accept:
        "text/html,application/xhtml+xml,text/plain;q=0.9,application/json;q=0.9,application/x-ndjson;q=0.9,application/rdap+json;q=0.9,application/xml;q=0.8,text/css;q=0.8",
    },
  };
  const recordRefusal = ({ refusal }: { refusal: string | null }): void => {
    evidence.refusal = refusal ?? undefined;
  };
  try {
    const robotsOutcome = await checkRobots(target, fetchImpl, init, evidence);
    if (robotsOutcome) {
      return finish(robotsOutcome);
    }

    evidence.phase = "target-request";
    let hops = 0;
    let currentUrl = url;
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: the requested page, after both scraper lanes failed (SSRF-guarded)
    let restricted = false;
    const response = await fetchPublicUrl(
      url,
      withTargetRequestEvidence(fetchImpl, evidence),
      init,
      (outcome) => {
        hops = outcome.redirectHops;
        currentUrl = outcome.finalUrl ?? url;
        recordRefusal(outcome);
      },
      (hop) => !(restricted = hostedFetchBlock(hop) !== null),
      trackUrlChecks(evidence, "targetUrlChecks"),
    );
    evidence.redirectHops = hops;
    if (!response) {
      return finish(restricted ? "policy-blocked" : "ssrf-refused");
    }
    evidence.status = response.status;
    evidence.phase = "target-body";
    const contentType = response.headers.get("content-type");
    const mime = contentType?.split(";")[0]?.trim().toLowerCase();
    evidence.contentType = mime;
    if (response.status < 200 || response.status >= 300) {
      // Cloudflare names its own challenge in a header, whatever the page says.
      if (response.headers.get("cf-mitigated") === "challenge") {
        evidence.challengeMarker = "cloudflare-challenge";
      }
      await response.body?.cancel().catch(() => undefined);
      return finish("http-status");
    }
    // A generic type only says the server does not know it (prod
    // FGEzvWBOZ-zEJNro 2026-12-19: a 9,588-byte raw.githubusercontent.com
    // text file refused as unsupported). Its bytes decide below.
    let readable = readableContentKind(mime);
    if (readable === "unsupported") {
      const lengthHeader = response.headers.get("content-length");
      const declaredBytes = Number(lengthHeader);
      if (
        lengthHeader !== null &&
        Number.isSafeInteger(declaredBytes) &&
        declaredBytes >= 0
      ) {
        evidence.bodyDeclaredBytes = declaredBytes;
      }
      await response.body?.cancel().catch(() => undefined);
      return finish("unsupported-content-type");
    }
    const body = await readDirectBody(
      response,
      DIRECT_FETCH_MAX_BYTES,
      evidence,
      "target",
    );
    if (body.tooLarge) {
      evidence.bodyBytes = body.bytes;
      return finish("too-large");
    }
    evidence.bodyBytes = body.data.byteLength;
    if (readable === "sniff") {
      const sniffed = sniffBody(body.data);
      if (sniffed.read === null) {
        evidence.contentSniff = "binary";
        // A named media file gets the answer that names its tool.
        if (sniffed.mime) {
          evidence.contentType = sniffed.mime;
        } else {
          evidence.contentMagic = Buffer.from(
            body.data.subarray(0, 4),
          ).toString("hex");
        }
        return finish("unsupported-content-type");
      }
      readable = sniffed.read;
      evidence.contentSniff = sniffed.read;
      // Plain text: the page conversion treats it like a text/plain answer.
      evidence.contentType =
        sniffed.read === "pdf" ? PDF_CONTENT_TYPE : "text/plain";
    }
    const html =
      readable === "pdf"
        ? await readPdfPage(body.data)
        : decodeBody(body.data, contentType);
    if (signal.aborted) {
      return finish("deadline");
    }
    if (html === null) {
      return finish("unsupported-content-type");
    }
    if (html.trim() === "") {
      return finish("empty");
    }
    const challengeMarker =
      readable === "pdf" ||
      (isJsonContentType(mime) && !html.trimStart().startsWith("<"))
        ? null
        : botChallengeMarker(html);
    if (challengeMarker) {
      evidence.challengeMarker = challengeMarker;
      return finish("bot-challenge");
    }
    evidence.outcome = "recovered";
    evidence.elapsedMs = Math.round(performance.now() - startedAt);
    return {
      ok: true,
      html,
      // The response URL can be the pinned IP. Resolve links from the
      // logical URL of the last validated hop.
      currentUrl,
      statusCode: response.status,
      evidence,
    };
  } catch (error) {
    if (error instanceof Error && (isAbort(error) || signal.aborted)) {
      return finish("deadline");
    }
    evidence.transportError =
      error instanceof Error
        ? describeTransportError(error)
        : { name: typeof error, code: null };
    return finish("transport-error");
  }
}

/**
 * RFC 9309 gate for one target: null when the fetch may proceed, else the
 * lane outcome that stops it. Records the robots status on `evidence`.
 */
async function checkRobots(
  target: URL,
  fetchImpl: typeof globalThis.fetch,
  init: RequestInit,
  evidence: DirectLaneEvidence,
): Promise<"ssrf-refused" | "robots-unavailable" | "robots-disallowed" | null> {
  evidence.phase = "robots-request";
  evidence.robotsRequestsStarted = 0;
  evidence.robotsHeadersReceived = 0;
  robotsRequestPeerStart.set(
    evidence,
    directHeadersReceived.get(fetchImpl) ?? 0,
  );
  const policies =
    robotsPolicyCaches.get(fetchImpl) ?? new Map<string, CachedRobotsPolicy>();
  robotsPolicyCaches.set(fetchImpl, policies);
  const cached = policies.get(target.origin);
  if (cached && cached.expiresAt > Date.now()) {
    evidence.robotsStatus = cached.status;
    return cached.status === 200
      ? applyRobotsPolicy(target, cached.policy, evidence, cached.tag)
      : null;
  }
  const discardCachedPolicy = (): void => {
    if (policies.get(target.origin) === cached) {
      policies.delete(target.origin);
    }
  };
  if (cached?.status !== 200 || cached.staleUntil <= Date.now()) {
    discardCachedPolicy();
  }
  const robotsStartedAt = Date.now();
  const fetchWithTiming = Object.assign(
    async (
      input: string | URL | Request,
      requestInit?: RequestInit,
    ): Promise<Response> => {
      const requestStartedAt = performance.now();
      evidence.robotsRequestsStarted =
        (evidence.robotsRequestsStarted ?? 0) + 1;
      try {
        const response = await fetchImpl(input, requestInit);
        countDirectHeaders(fetchImpl);
        evidence.robotsHeadersReceived =
          (evidence.robotsHeadersReceived ?? 0) + 1;
        return response;
      } finally {
        evidence.robotsLastRequestMs = Math.round(
          performance.now() - requestStartedAt,
        );
      }
    },
    { preconnect: fetchImpl.preconnect },
  );
  // oxlint-disable-next-line restricted/no-raw-fetch -- external API: the target site's robots.txt (SSRF-guarded)
  const robots = await fetchPublicUrl(
    new URL("/robots.txt", target.origin).toString(),
    fetchWithTiming,
    init,
    ({ refusal, redirectHops }) => {
      evidence.robotsRedirectHops = redirectHops;
      evidence.refusal = refusal ?? undefined;
    },
    (hop) => hostedFetchBlock(hop) === null,
    trackUrlChecks(evidence, "robotsUrlChecks"),
  );
  if (!robots && evidence.refusal === REDIRECT_LIMIT_REFUSAL) {
    // RFC 9309: a robots.txt behind a redirect loop counts as missing. It ended
    // our fetch before the page was asked for (prod yM6fG744 2026-12-31).
    evidence.refusal = undefined;
    return null;
  }
  if (!robots) {
    // A temporary resolver failure leaves the site's policy unknown. Carry
    // that outcome through direct-first routing so it cannot ask the render
    // lane to load the page while robots.txt is unavailable.
    return evidence.robotsUrlChecks?.lastDnsOutcome === "temporary"
      ? "robots-unavailable"
      : "ssrf-refused";
  }
  evidence.robotsStatus = robots.status;
  evidence.phase = "robots-body";
  const receivedAt = Date.now();
  const { expiresAt, staleUntil } = robotsCacheWindows(
    robots.headers,
    robotsStartedAt,
    receivedAt,
  );
  const cachePolicy = (policy: CachedRobotsPolicy): void => {
    // Keep an explicit, fresh answer from the origin only. An older
    // request can finish after a fresher answer has already landed.
    if (
      evidence.robotsRedirectHops !== 0 ||
      policy.expiresAt <= Date.now() ||
      policies.has(target.origin)
    ) {
      return;
    }
    if (policies.size >= ROBOTS_CACHE_MAX_ORIGINS) {
      const oldest = policies.keys().next().value;
      if (oldest !== undefined) {
        policies.delete(oldest);
      }
    }
    policies.set(target.origin, policy);
  };
  if (robots.status >= 500) {
    evidence.robotsUnavailableReason = "server-error";
    await robots.body?.cancel().catch(() => undefined);
    // A cached, complete policy can cover a temporary 5xx only when it
    // explicitly grants stale-if-error. An absent policy never grants access
    // during an outage. The current target still goes through URL validation.
    if (
      [500, 502, 503, 504].includes(robots.status) &&
      cached?.status === 200 &&
      policies.get(target.origin) === cached &&
      cached.staleUntil > Date.now()
    ) {
      evidence.robotsUsedStalePolicy = true;
      return applyRobotsPolicy(target, cached.policy, evidence, cached.tag);
    }
    return "robots-unavailable";
  }
  discardCachedPolicy();
  if (robots.status >= 200 && robots.status < 300) {
    const body = await readDirectBody(
      robots,
      ROBOTS_MAX_BYTES,
      evidence,
      "robots",
    );
    // Past the parse limit RFC 9309 lets us use what was read; a bounded
    // reader drops it, so an oversized file counts as unavailable.
    if (body.tooLarge) {
      evidence.robotsUnavailableReason = "too-large";
      return "robots-unavailable";
    }
    const policy = decodeBody(body.data, robots.headers.get("content-type"));
    // Some origins serve a successful HTML interstitial in place of
    // robots.txt. It did not supply an access policy for the requested page.
    const challenge = botChallengeMarker(policy);
    if (challenge) {
      evidence.robotsUnavailableReason = "challenge";
      evidence.robotsChallengeMarker = challenge;
      return "robots-unavailable";
    }
    const tag = createHash("sha256")
      .update(body.data)
      .digest("hex")
      .slice(0, 24);
    if (
      robots.status === 200 &&
      /^text\/plain(?:;|$)/i.test(robots.headers.get("content-type") ?? "")
    ) {
      cachePolicy({ status: 200, expiresAt, staleUntil, policy, tag });
    }
    return applyRobotsPolicy(target, policy, evidence, tag);
  }
  // 4xx (and a 3xx without a location): RFC 9309 2.3.1.3 allows all.
  if (robots.status === 404 || robots.status === 410) {
    cachePolicy({ status: robots.status, expiresAt });
  }
  await robots.body?.cancel().catch(() => undefined);
  return null;
}

function applyRobotsPolicy(
  target: URL,
  policy: string,
  evidence: DirectLaneEvidence,
  tag: string,
): "robots-disallowed" | null {
  evidence.robotsPolicy = robotsDecision(
    policy,
    DIRECT_FETCH_ROBOTS_TOKEN,
    `${target.pathname}${target.search}`,
  );
  if (
    evidence.robotsPolicy.decision === "disallow-all" ||
    evidence.robotsPolicy.decision === "disallow-pattern"
  ) {
    evidence.robotsPolicyTag = tag;
    return "robots-disallowed";
  }
  return null;
}

function trackUrlChecks(
  evidence: DirectLaneEvidence,
  key: "robotsUrlChecks" | "targetUrlChecks",
): (progress: PublicUrlCheckProgress) => void {
  const checks: DirectUrlChecks = { started: 0, completed: 0 };
  evidence[key] = checks;
  return (progress) => {
    if (progress.stage === "start") {
      checks.started += 1;
    } else {
      checks.completed += 1;
      checks.lastMs = progress.elapsedMs;
      checks.lastDnsOutcome = progress.dnsOutcome;
    }
  };
}

function withTargetRequestEvidence(
  fetchImpl: typeof globalThis.fetch,
  evidence: DirectLaneEvidence,
): typeof globalThis.fetch {
  evidence.targetRequestsStarted = 0;
  evidence.targetHeadersReceived = 0;
  return Object.assign(
    async (
      input: string | URL | Request,
      init?: RequestInit,
    ): Promise<Response> => {
      let requestStartedAt = performance.now();
      evidence.targetRequestsStarted =
        (evidence.targetRequestsStarted ?? 0) + 1;
      try {
        const response = await fetchImpl(input, init);
        countDirectHeaders(fetchImpl);
        evidence.targetHeadersReceived =
          (evidence.targetHeadersReceived ?? 0) + 1;
        return response;
      } catch (error) {
        // A reset before headers can be a stale idle connection, including
        // on a redirected GET. Repeat that validated hop once per fetch.
        if (
          evidence.targetResetBeforeRetry !== undefined ||
          init?.signal?.aborted ||
          !(error instanceof Error) ||
          describeTransportError(error).code !== "ECONNRESET"
        ) {
          return Promise.reject(error);
        }
        evidence.targetResetBeforeRetry = {
          elapsedMs: Math.round(performance.now() - requestStartedAt),
        };
        requestStartedAt = performance.now();
        evidence.targetRequestsStarted++;
        const response = await fetchImpl(input, init);
        countDirectHeaders(fetchImpl);
        evidence.targetHeadersReceived =
          (evidence.targetHeadersReceived ?? 0) + 1;
        return response;
      } finally {
        evidence.targetLastRequestMs = Math.round(
          performance.now() - requestStartedAt,
        );
      }
    },
    { preconnect: fetchImpl.preconnect },
  );
}

/** Largest file the save-as-file mode downloads. */
export const DIRECT_FILE_MAX_BYTES = FETCH_FILE_LIMIT_MB * 1024 * 1024;

/**
 * Deadline of a direct file download (large files on slow portals). Also the
 * budget of generation reference links we load before dispatch.
 */
export const DIRECT_FILE_DEADLINE_MS = 120_000;

export type DirectFileResult =
  | {
      ok: true;
      bytes: Uint8Array;
      contentType: string | null;
      /** File name from Content-Disposition, when the server sends one. */
      dispositionName: string | null;
      currentUrl: string;
      statusCode: number;
      evidence: DirectLaneEvidence;
    }
  | { ok: false; evidence: DirectLaneEvidence };

function dispositionFilename(header: string | null): string | null {
  if (!header) {
    return null;
  }
  const extended = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(header)?.[1];
  if (extended) {
    try {
      return decodeURIComponent(extended.trim().replace(/^"|"$/g, ""));
    } catch {
      // Fall through to the plain parameter.
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header)?.[1];
  return plain?.trim() || null;
}

/**
 * Download `url` as raw bytes (any content type) from this server, under the
 * same rules as fetchDirect: SSRF-guarded hops, robots.txt respected, honest
 * user agent, one deadline, bounded body (`maxBytes`).
 */
export async function fetchDirectFile(
  url: string,
  fetchImpl: typeof globalThis.fetch,
  deadlineMs: number,
  maxBytes: number = DIRECT_FILE_MAX_BYTES,
): Promise<DirectFileResult> {
  const startedAt = performance.now();
  const evidence: DirectLaneEvidence = {
    outcome: "transport-error",
    deadlineMs,
    elapsedMs: 0,
    startedAt: new Date().toISOString(),
  };
  const finish = (
    outcome: DirectLaneOutcome,
  ): { ok: false; evidence: DirectLaneEvidence } => {
    evidence.outcome = outcome;
    evidence.elapsedMs = Math.round(performance.now() - startedAt);
    recordRobotsDeadlinePeers(fetchImpl, evidence);
    return { ok: false, evidence };
  };
  const target = URL.parse(url);
  if (!target) {
    return finish("ssrf-refused");
  }
  const signal = AbortSignal.timeout(deadlineMs);
  const init: RequestInit = {
    signal,
    credentials: "omit",
    headers: { "User-Agent": DIRECT_FETCH_USER_AGENT, Accept: "*/*" },
  };
  try {
    const robotsOutcome = await checkRobots(target, fetchImpl, init, evidence);
    if (robotsOutcome) {
      return finish(robotsOutcome);
    }
    evidence.phase = "target-request";
    let hops = 0;
    let currentUrl = url;
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: the requested file (SSRF-guarded)
    let restricted = false;
    const response = await fetchPublicUrl(
      url,
      withTargetRequestEvidence(fetchImpl, evidence),
      init,
      (outcome) => {
        hops = outcome.redirectHops;
        currentUrl = outcome.finalUrl ?? url;
        evidence.refusal = outcome.refusal ?? undefined;
      },
      (hop) => !(restricted = hostedFetchBlock(hop) !== null),
      trackUrlChecks(evidence, "targetUrlChecks"),
    );
    evidence.redirectHops = hops;
    if (!response) {
      return finish(restricted ? "policy-blocked" : "ssrf-refused");
    }
    evidence.status = response.status;
    evidence.phase = "target-body";
    const contentType = response.headers.get("content-type");
    evidence.contentType = contentType?.split(";")[0]?.trim().toLowerCase();
    if (response.status < 200 || response.status >= 300) {
      await response.body?.cancel().catch(() => undefined);
      return finish("http-status");
    }
    const body = await readDirectBody(response, maxBytes, evidence, "target");
    if (body.tooLarge) {
      evidence.bodyBytes = body.bytes;
      return finish("too-large");
    }
    evidence.bodyBytes = body.data.byteLength;
    if (body.data.byteLength === 0) {
      return finish("empty");
    }
    evidence.outcome = "recovered";
    evidence.elapsedMs = Math.round(performance.now() - startedAt);
    return {
      ok: true,
      bytes: body.data,
      contentType,
      dispositionName: dispositionFilename(
        response.headers.get("content-disposition"),
      ),
      currentUrl,
      statusCode: response.status,
      evidence,
    };
  } catch (error) {
    if (error instanceof Error && (isAbort(error) || signal.aborted)) {
      return finish("deadline");
    }
    evidence.transportError =
      error instanceof Error
        ? describeTransportError(error)
        : { name: typeof error, code: null };
    return finish("transport-error");
  }
}

/** Name and system code of a thrown fetch error, never its message. */
export function describeTransportError(error: Error): {
  name: string;
  code: string | null;
} {
  const own =
    "code" in error && typeof error.code === "string" ? error.code : undefined;
  const causeCode =
    error.cause instanceof Error &&
    "code" in error.cause &&
    typeof error.cause.code === "string"
      ? error.cause.code
      : undefined;
  const code = own ?? causeCode ?? null;
  return { name: error.name, code };
}
