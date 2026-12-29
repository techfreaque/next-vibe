/**
 * Direct-first lane policy for Fetch URL.
 *
 * Static public content hosts (raw files, gists, package CDNs) answer our own
 * fetch instantly and never need a scraper's browser or proxy exit. For them
 * the direct lane runs first and Scrappey only runs when the direct fetch is
 * blocked (401/403/429/503 or a bot-challenge page) or fails. An explicit
 * robots.txt disallow stops the request before it reaches a render provider.
 *
 * The host list is data: a small seed plus hosts learned from outcomes. A host
 * is learned when our own fetch delivered its page (direct-first or the
 * fallback lane) and forgotten as soon as it blocks us.
 */

import type { DirectLaneEvidence, DirectLaneOutcome } from "./direct-fetch";

/** Hosts known to serve static public files without bot protection. */
export const DIRECT_FIRST_SEED_HOSTS: ReadonlySet<string> = new Set([
  "raw.githubusercontent.com",
  "gist.githubusercontent.com",
  "objects.githubusercontent.com",
  "cdn.jsdelivr.net",
  "unpkg.com",
  // X/Twitter's media CDNs serve public images and videos to any client. A
  // video link sent to Scrappey cost two paid lanes and an error (prod
  // 2026-12-18: video.twimg.com, browser lane got the proxy's 407); our own
  // fetch identifies the file in one request and hands back the download
  // guidance.
  "pbs.twimg.com",
  "video.twimg.com",
]);

/** How long a learned host stays direct-first without a new success. */
export const DIRECT_FIRST_LEARNED_MS = 24 * 60 * 60 * 1000;
/** Shared expiry keys of learned hosts (realtime/shared-expiry-store.ts). */
export const DIRECT_FIRST_LEARNED_KEY_PREFIX = "fetch-url:direct-first:";
/** Static content answers fast; a slower host falls through to the scraper. */
export const DIRECT_FIRST_DEADLINE_MS = 10_000;

const BLOCKING_STATUSES: ReadonlySet<number> = new Set([401, 403, 429, 503]);
const BLOCKING_OUTCOMES: ReadonlySet<DirectLaneOutcome> = new Set([
  "bot-challenge",
  "robots-disallowed",
]);

export type BotChallengeMarker =
  | "cloudflare-challenge"
  | "human-verification"
  | "javascript-and-cookies"
  | "interstitial-title"
  | "access-denied";

/**
 * A challenge interstitial is a small HTML page. Larger pages and non-HTML
 * bodies (a README that mentions captchas) are content.
 */
export function botChallengeMarker(body: string): BotChallengeMarker | null {
  if (body.length > 60_000 || !/<html[\s>]/i.test(body.slice(0, 1024))) {
    return null;
  }
  if (/cf[-_]chl/i.test(body)) {
    return "cloudflare-challenge";
  }
  const title = /<title\b[^>]*>\s*([^<]*)<\/title\s*>/i.exec(body)?.[1]?.trim();
  if (
    /^(?:captcha(?: verification)?|verify (?:that )?you are (?:a )?human)[.!]?$/i.test(
      title ?? "",
    ) ||
    /<(?:form|iframe|div)\b[^>]*\b(?:id|class)=["'][^"']*\b(?:g-recaptcha|h-captcha|captcha-form)\b/i.test(
      body,
    )
  ) {
    return "human-verification";
  }
  // A self-hosted check: a "Verification" page whose own challenge element
  // sets a cookie and reloads (prod oDGvxY3W1VelAV4j 2026-12-25, 200, 16 KB).
  if (
    /\bverification[.!]?$/i.test(title ?? "") &&
    /<[a-z]+\b[^>]*\b(?:id|class)=["'][^"']*\bchallenge-(?:container|checkbox|form|prompt)\b/i.test(
      body,
    ) &&
    /\blocation\.reload\b/.test(body)
  ) {
    return "human-verification";
  }
  if (/enable javascript and cookies/i.test(body)) {
    return "javascript-and-cookies";
  }
  if (
    /^(?:just a moment|attention required)(?:[.!]+|\s*\|.*)?$/i.test(
      title ?? "",
    )
  ) {
    return "interstitial-title";
  }
  return /^access denied(?:[.!]+|\s*\|.*)?$/i.test(title ?? "")
    ? "access-denied"
    : null;
}

export function looksLikeBotChallenge(body: string): boolean {
  return botChallengeMarker(body) !== null;
}

/** The host answered with a block, so it must not stay direct-first. */
export function isDirectBlock(evidence: DirectLaneEvidence): boolean {
  return (
    BLOCKING_OUTCOMES.has(evidence.outcome) ||
    (evidence.outcome === "http-status" &&
      evidence.status !== undefined &&
      BLOCKING_STATUSES.has(evidence.status))
  );
}

/**
 * A block that says the whole host turns our fetches away. A robots.txt
 * disallow names one path: the host's other pages still answer directly, so
 * forgetting it made a host with a disallowed section flip between the
 * direct lane and a 50 s scraper browser deadline (prod darkforums.ru
 * 2026-12-15, 376 "Fetch URL error" rows).
 */
export function isHostWideDirectBlock(evidence: DirectLaneEvidence): boolean {
  return evidence.outcome !== "robots-disallowed" && isDirectBlock(evidence);
}

export type DirectFirstEvidence = {
  source: "seed" | "learned" | "challenge-wall";
  outcome: "recovered" | DirectLaneOutcome;
  status: number | null;
  blocked: boolean;
};
