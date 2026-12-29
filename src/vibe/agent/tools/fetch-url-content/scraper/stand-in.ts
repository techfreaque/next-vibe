/** When our own plain fetch may answer for a failed scraper lane. */

import "server-only";

import type { FetchUrlService } from "./service";
import {
  type FetchResult,
  SCRAPER_BROWSER_CHALLENGE_ERROR,
  type ScrappeyResponse,
} from "./types";

/**
 * The direct lane runs when Scrappey failed at the supplier without a
 * verified site status or site-side network failure — either after both
 * scraper lanes failed, or immediately after a supplier access/account
 * refusal (401/402/403/429 at proxy-status, where retrying the second
 * Scrappey lane cannot help) — provided the caller's input was fine and the
 * host did not just refuse us (that answer stays the site's refusal).
 */
export function directLaneEligible(
  service: FetchUrlService,
  url: string,
  result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
): boolean {
  const attempts = result.scraperAttempts ?? [];
  const modes = new Set(attempts.map((attempt) => attempt.mode));
  const supplierAccessRefusal =
    attempts.length > 0 &&
    attempts.every(
      (attempt) =>
        attempt.failureStage === "proxy-status" &&
        (attempt.upstreamStatus === 401 ||
          attempt.upstreamStatus === 402 ||
          attempt.upstreamStatus === 403 ||
          attempt.upstreamStatus === 429) &&
        attempt.targetStatusCode === undefined,
    );
  return (
    !result.isCallerError &&
    result.urlRejection === undefined &&
    ((modes.has("browser") && modes.has("request")) || supplierAccessRefusal) &&
    attempts.every(
      (attempt) =>
        !attempt.ok &&
        attempt.failureStage?.startsWith("proxy-") === true &&
        !(
          attempt.solutionVerified === true &&
          attempt.targetStatusCode !== undefined &&
          attempt.targetStatusCode !== 407 &&
          // A challenge page answers the scraper's exit IP, not the
          // request: our own egress may still get the page (prod
          // iyXlKILosKDb3MJC 2026-12-19: ncbi.nlm.nih.gov gave the request
          // lane a reCAPTCHA with status 200 while the browser lane timed
          // out, and no direct attempt ran).
          attempt.error !== SCRAPER_BROWSER_CHALLENGE_ERROR
        ),
    ) &&
    service.memory.recentHostRefusal(url) === undefined
  );
}

/**
 * A hedged request-lane failure the direct lane may stand in for: the
 * supplier failed without verifying a site status (same rule as the
 * fallback direct lane), and the host did not just refuse us.
 */
export function directStandInEligible(
  service: FetchUrlService,
  url: string,
  result: FetchResult<ScrappeyResponse>,
): boolean {
  return (
    !result.ok &&
    result.blockedByPolicy !== true &&
    result.isCallerError !== true &&
    result.urlRejection === undefined &&
    result.failureStage?.startsWith("proxy-") === true &&
    !(
      result.solutionVerified === true &&
      result.targetStatusCode !== undefined &&
      result.targetStatusCode !== 407
    ) &&
    service.memory.recentHostRefusal(url) === undefined
  );
}
