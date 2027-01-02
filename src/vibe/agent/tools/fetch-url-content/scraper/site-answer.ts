/** What the lanes prove about the site: refused, down, or a fault of the supplier. */

import "server-only";

import { type DirectLaneEvidence, isRobotsPolicyReset } from "../direct-fetch";
import { fetchUrlRejection, PUBLIC_FETCH_URL_HINT } from "../public-url";
import { isScraperProxyAuthenticationFailure } from "./attempt-outcome";
import {
  type FetchResult,
  type KeptStatuslessPage,
  type ScrapeAttempt,
  type ScrapeResponseEvidence,
  type ScrappeyResponse,
  TERMINAL_VERIFIED_TARGET_STATUSES,
} from "./types";

export function robotsPolicyTimedOut(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "deadline" &&
    (evidence.phase === "robots-request" || evidence.phase === "robots-body")
  );
}

/**
 * The site's retrieved robots.txt disallows this path: the site's own answer
 * to the request, the same one the direct-first lane returns.
 */
export function isRetrievedRobotsDisallow(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "robots-disallowed" &&
    (evidence.robotsPolicy?.decision === "disallow-all" ||
      evidence.robotsPolicy?.decision === "disallow-pattern")
  );
}

/**
 * The site's robots.txt forbids every lane from reading the page: a
 * retrieved disallow, or a 5xx from the site's own server for robots.txt
 * (RFC 9309: a server error makes robots.txt a full disallow). Either one is
 * the site's final answer, so a scraper lane still running cannot change the
 * outcome and the caller is answered at once. A reset also stops further
 * attempts because no policy was established. Used by the stand-in racing
 * the browser lane and by the secondary-provider gate, like the direct-first
 * lane's robots check (prod yM6fG744NllD3z5M 2026-12-19 10:07: robots.txt
 * 522, origin down, read by our lane while the browser lane still ran).
 */
export function robotsForbidsRead(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    isRetrievedRobotsDisallow(evidence) ||
    isRobotsPolicyReset(evidence) ||
    (evidence?.outcome === "robots-unavailable" &&
      evidence.robotsUnavailableReason === "server-error")
  );
}

/**
 * A served file bigger than our page reader takes. A scraper cannot render it
 * into a page either (prod yM6fG744NllD3z5M 2027-01-02: a 13.9 MB PDF ran
 * both scraper lanes into their deadlines).
 */
export function fileOverReadCap(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    evidence?.outcome === "too-large" &&
    evidence.phase === "target-body" &&
    evidence.contentType !== undefined &&
    !evidence.contentType.includes("html")
  );
}

/** Why our own fetch knows the address is a file no lane can read as a page. */
export function unreadableFileReason(
  evidence: DirectLaneEvidence | undefined,
): "unsupported-content-type" | "file-over-read-cap" | undefined {
  if (evidence?.outcome === "unsupported-content-type") {
    return "unsupported-content-type";
  }
  return fileOverReadCap(evidence) ? "file-over-read-cap" : undefined;
}

/** The status our own fetch got, when no browser can get past it either. */
function terminalSiteStatus(
  evidence: DirectLaneEvidence | undefined,
): number | undefined {
  return evidence?.outcome === "http-status" &&
    evidence.challengeMarker === undefined &&
    evidence.status !== undefined &&
    TERMINAL_VERIFIED_TARGET_STATUSES.has(evidence.status)
    ? evidence.status
    : undefined;
}

/**
 * Our own fetch already has the site's final answer, so no scraper lane can
 * read the page: a robots refusal, a 2xx with a file that is no page (prod
 * yM6fG744NllD3z5M 2026-12-30: a video address that our fetch had identified
 * still went to the scrapers), or a status such as 404 or Cloudflare's 526
 * (prod mW-EEw41 2027-01-01: the scrapers were asked for a page our fetch
 * knew was missing, and their failure became the answer's error).
 */
export function siteAnswerIsFinal(
  evidence: DirectLaneEvidence | undefined,
): boolean {
  return (
    unreadableFileReason(evidence) !== undefined ||
    terminalSiteStatus(evidence) !== undefined ||
    robotsForbidsRead(evidence)
  );
}

/** The failure a final answer of the site to our own fetch stands for. */
export function siteAnswerFailure(
  evidence: DirectLaneEvidence,
): Extract<FetchResult<never>, { ok: false }> {
  const status = terminalSiteStatus(evidence);
  return status === undefined
    ? {
        ok: false,
        error: "Direct fetch could not read the page",
        failureStage: "direct-fetch",
      }
    : {
        ok: false,
        error: `Target HTTP ${status}.`,
        failureStage: "target-status",
        targetStatusCode: status,
        solutionVerified: true,
      };
}

/**
 * Every scraper attempt failed the way a down site makes it fail: no
 * response before its deadline, cancelled by the other lane, or a network
 * failure reaching the target. A supplier error, a proxy status or any
 * target answer is not explained by an outage. True for no attempts.
 */
export function scraperFailuresExplainedBySiteOutage(
  attempts: readonly ScrapeAttempt[],
): boolean {
  return attempts.every(
    (attempt) =>
      !attempt.ok &&
      (attempt.cancelledByHedge === true ||
        attempt.failureStage === "target-network" ||
        (attempt.deadlineFired && attempt.failureStage === "proxy-headers")),
  );
}

/**
 * This lane gave up without an answer, while the site took longer than that to
 * answer the other lane with its own server error: the site was slow, not the
 * supplier (prod yM6fG744 2027-01-01: a verified 502 after 33 s beside a lane
 * that waits 25 s). The supplier's own clock counts, so its queue does not.
 */
export function siteFailedSlowerThanLaneWaited(
  attempt: ScrapeAttempt,
  phases: readonly ScrapeAttempt[],
): boolean {
  return (
    attempt.deadlineFired &&
    attempt.failureStage === "proxy-headers" &&
    phases.some(
      (other) =>
        other.failureStage === "target-status" &&
        other.solutionVerified === true &&
        other.targetStatusCode !== undefined &&
        other.targetStatusCode >= 500 &&
        other.proxyReportedElapsedMs !== undefined &&
        other.proxyReportedElapsedMs >= attempt.elapsedMs,
    )
  );
}

export function scraperFailureKind(
  evidence: ScrapeResponseEvidence,
  timedOut: boolean,
): string {
  if (evidence.failureStage === "target-status") {
    return `http-${evidence.targetStatusCode ?? "unknown"}`;
  }
  if (
    evidence.failureStage === "target-network" &&
    evidence.targetNetworkFailure
  ) {
    return evidence.targetNetworkFailure;
  }
  if (isScraperProxyAuthenticationFailure(evidence)) {
    return "proxy-authentication";
  }
  if (evidence.failureStage === "proxy-status") {
    const status = `http-${evidence.upstreamStatus ?? "unknown"}`;
    return evidence.proxyErrorCode
      ? `${status}-${evidence.proxyErrorCode}`
      : status;
  }
  if (
    evidence.failureStage === "proxy-body" &&
    evidence.invalidTargetStatusShape
  ) {
    return `invalid-target-status-${evidence.invalidTargetStatusShape}`;
  }
  return timedOut
    ? "deadline"
    : (evidence.proxyErrorCode ?? evidence.proxyBodyRead ?? "unclassified");
}

/**
 * A failed first lane that still carried the site's own answer, while the
 * other lane then verified the site's status. That verified status is the
 * whole outcome; the site refusal row keeps both phases.
 * - A verified page without a target status, held aside (prod KJUjRJn0:
 *   statusless browser page, request verified 404).
 * - CODE-0021: the supplier wrapped the status the site answered in an error
 *   envelope (prod cdwnc1 04:11: "Target HTTP 307", request verified 403).
 * - A verified 407 behind the anti-bot vendor the supplier named, when the
 *   other lane verified the site's bot refusal 403/429 (prod FFGHtYod:
 *   recaptcha 407, request verified 403). A 407 without both can be the
 *   supplier's own proxy (the vendor field also names plain CDNs) and keeps
 *   its error.
 */
export function firstLaneCarriedSiteAnswer(
  attempt: ScrapeAttempt,
  verifiedStatus: number,
): boolean {
  if (
    attempt.failureStage === "proxy-body" &&
    attempt.invalidTargetStatusShape === "missing" &&
    attempt.solutionVerified === true &&
    attempt.proxyBodyStatus === "success"
  ) {
    return true;
  }
  if (
    attempt.failureStage === "proxy-status" &&
    attempt.proxyErrorCode === "CODE-0021" &&
    attempt.targetStatusCode !== undefined
  ) {
    return true;
  }
  return (
    attempt.failureStage === "proxy-result" &&
    attempt.targetStatusCode === 407 &&
    attempt.solutionVerified === true &&
    attempt.supplierAntibotProvider !== undefined &&
    (verifiedStatus === 403 || verifiedStatus === 429)
  );
}

/**
 * A fetch that failed without a verified target status (other lane timed
 * out, scraper error) answers with the verified statusless page if one lane
 * kept it. A verified status from the other lane (e.g. 404) stands, except
 * that of a bot challenge: it belongs to the challenge, not to the page.
 */
export function keepStatuslessPage(
  result: FetchResult<ScrappeyResponse>,
  kept: KeptStatuslessPage,
): FetchResult<ScrappeyResponse> {
  if (
    result.ok ||
    result.blockedByPolicy ||
    robotsForbidsRead(result.directStandIn?.evidence) ||
    !kept.page ||
    (result.solutionVerified === true &&
      result.targetStatusCode !== undefined &&
      result.challengeMarker === undefined)
  ) {
    return result;
  }
  return {
    ok: true,
    data: kept.page,
    scraperAttempts: result.scraperAttempts,
    laneMemory: result.laneMemory,
    statuslessPageMode: kept.mode,
  };
}

/** Whether trying the other Scrappey mode could recover this failure. */
export function shouldRetryScrapeMode(failure: {
  blockedByPolicy?: true;
  failureStage?: ScrapeResponseEvidence["failureStage"];
  isCallerError?: boolean;
  solutionVerified?: boolean;
  upstreamStatus?: number;
  targetStatusCode?: number;
}): boolean {
  if (
    failure.blockedByPolicy ||
    failure.isCallerError ||
    failure.failureStage === "target-no-content"
  ) {
    return false;
  }
  const target = failure.targetStatusCode;
  // Keep reporting known target refusals immediately. A proxy authentication
  // or explicitly unverified status can recover in plain-request mode.
  if (
    failure.solutionVerified !== false &&
    target !== undefined &&
    target >= 400 &&
    target < 500 &&
    target !== 407
  ) {
    return false;
  }
  const status = failure.upstreamStatus;
  // No headers / dropped body / empty 2xx solution, or a scraper 5xx.
  return status === undefined || status < 300 || status >= 500;
}

/** The supplier says it could not solve the site's challenge. */
function unsolved(phase: ScrapeAttempt): boolean {
  return (
    phase.providerStepEvidence?.supplierError?.reportsUnsolvedChallenge === true
  );
}

/**
 * Our direct lane got the site's verified 403/429 and every scraper lane
 * failed against its wall: a request lane reported an unsolved challenge
 * and no lane got past it (the others hit their deadline or also reported
 * the challenge). A supplier outage without a challenge never counts.
 */
export function challengeWallBeatScrapers(
  directLane: DirectLaneEvidence | undefined,
  phases: readonly ScrapeAttempt[],
): boolean {
  if (
    directLane?.outcome !== "http-status" ||
    (directLane.status !== 403 && directLane.status !== 429) ||
    phases.length === 0
  ) {
    return false;
  }
  return (
    phases.some(unsolved) &&
    phases.every(
      (phase) =>
        !phase.ok &&
        phase.cancelledByHedge !== true &&
        (unsolved(phase) || phase.deadlineFired),
    )
  );
}

export function policyBlocked(): Extract<FetchResult<never>, { ok: false }> {
  return {
    ok: false,
    error: "Target refused by hosted fetch policy",
    blockedByPolicy: true,
  };
}

export function validateUrl(url: string): FetchResult<void> {
  const refusal = fetchUrlRejection(url);
  return refusal
    ? {
        ok: false,
        error: PUBLIC_FETCH_URL_HINT,
        isCallerError: true,
        urlRejection: refusal,
      }
    : { ok: true, data: undefined };
}
