/** How one scraper attempt ended, and what that allows next. */

import "server-only";

import type {
  FetchResult,
  ScrapeAttempt,
  ScrapeResponseEvidence,
  ScrappeyResponse,
} from "./types";

export function isSupplierAccountRefusal(
  result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
): { upstreamStatus: number } | null {
  const attempts = result.scraperAttempts ?? [];
  if (
    result.isCallerError ||
    result.urlRejection !== undefined ||
    attempts.length === 0
  ) {
    return null;
  }
  const allAccountRefusal = attempts.every(
    (attempt) =>
      !attempt.ok &&
      attempt.failureStage === "proxy-status" &&
      (attempt.upstreamStatus === 401 ||
        attempt.upstreamStatus === 402 ||
        attempt.upstreamStatus === 403) &&
      attempt.targetStatusCode === undefined &&
      attempt.providerStepEvidence?.supplierAccessRefusal?.reportedReason !==
        "domain-blocked",
  );
  const status = attempts[0]?.upstreamStatus;
  return allAccountRefusal && status !== undefined
    ? { upstreamStatus: status }
    : null;
}

export function isReusableRequestOutcome(
  attempt: ScrapeAttempt | undefined,
  notFoundRedirect: "none" | "same-origin" | "root-origin" = "none",
): boolean {
  const url = attempt?.targetUrlEvidence;
  return (
    attempt?.mode === "request" &&
    attempt.providerStepEvidence?.premiumProxy !== true &&
    (attempt.failureStage === "target-no-content" ||
      (attempt.failureStage === "target-status" &&
        (attempt.targetStatusCode === 401 ||
          attempt.targetStatusCode === 403 ||
          attempt.targetStatusCode === 404 ||
          attempt.targetStatusCode === 429))) &&
    attempt.solutionVerified === true &&
    (url?.reportedRelation === "same-url" ||
      (notFoundRedirect !== "none" &&
        attempt.targetStatusCode === 404 &&
        url !== undefined &&
        !url.requestedHasQuery &&
        (url.reportedRelation === "different-path" ||
          (notFoundRedirect === "root-origin" &&
            url.reportedRelation === "different-origin" &&
            url.requestedPathDepth === 0))))
  );
}

export function isBrowserTransportDeadline(
  attempt: ScrapeAttempt | undefined,
): boolean {
  return (
    attempt?.mode === "browser" &&
    attempt.deadlineFired &&
    (attempt.failureStage === "proxy-headers" ||
      (attempt.failureStage === "proxy-body" &&
        attempt.proxyBodyRead === "deadline"))
  );
}

export function isBrowserProxyAuthenticationFailure(
  attempt: ScrapeAttempt | undefined,
): boolean {
  return (
    attempt?.mode === "browser" && isScraperProxyAuthenticationFailure(attempt)
  );
}

/** A supplier HTTP error needs a matching proxy code to support its reported 407. */
export function isScraperProxyAuthenticationFailure(
  evidence: ScrapeResponseEvidence,
): boolean {
  return (
    evidence.targetStatusCode === 407 &&
    (evidence.failureStage === "proxy-result" ||
      (evidence.failureStage === "proxy-status" &&
        evidence.upstreamStatus === 500 &&
        (evidence.proxyErrorCode === "CODE-0048" ||
          evidence.proxyErrorCode === "CODE-0050" ||
          evidence.proxyErrorCode === "CODE-0053" ||
          evidence.proxyErrorCode === "CODE-0059")))
  );
}

export function isBrowserCode0021Failure(
  attempt: ScrapeAttempt | undefined,
): boolean {
  return (
    attempt?.mode === "browser" &&
    attempt.failureStage === "proxy-status" &&
    attempt.upstreamStatus === 500 &&
    attempt.proxyErrorCode === "CODE-0021" &&
    attempt.solutionVerified === false
  );
}

export function isBrowserMissingTargetStatusFailure(
  attempt: ScrapeAttempt | undefined,
): boolean {
  return (
    attempt?.mode === "browser" &&
    attempt.failureStage === "proxy-body" &&
    attempt.invalidTargetStatusShape === "missing" &&
    attempt.solutionVerified === true
  );
}

/** The premium attempt got the page, a policy block, or the site's own
 * verified status (past the challenge, that status is the site's answer). */
export function premiumAnswered(
  result: FetchResult<ScrappeyResponse>,
): boolean {
  return (
    result.ok ||
    result.blockedByPolicy === true ||
    (result.solutionVerified === true &&
      result.failureStage === "target-status" &&
      result.targetStatusCode !== undefined)
  );
}

/** A request-lane failure where the supplier could not pass the site's
 * anti-bot challenge (CODE-0004) and verified no site status. */
export function isUnsolvedRequestChallenge(
  result: FetchResult<ScrappeyResponse>,
): boolean {
  return (
    !result.ok &&
    result.blockedByPolicy !== true &&
    result.solutionVerified !== true &&
    result.supplierError?.reportsUnsolvedChallenge === true
  );
}
