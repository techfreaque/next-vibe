/** The second render provider, asked when the first one could not read the page. */

import "server-only";

import { fetchFromScrapingBee } from "../scrapingbee";
import { policyBlocked } from "./site-answer";
import {
  type FetchResult,
  type ScrappeyResponse,
  TERMINAL_VERIFIED_TARGET_STATUSES,
} from "./types";

export function secondaryProviderEligible(
  result: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
): boolean {
  return (
    !result.blockedByPolicy &&
    !result.isCallerError &&
    result.failureStage !== "target-no-content" &&
    !result.scraperAttempts?.some(
      (attempt) =>
        attempt.providerStepEvidence?.supplierAccessRefusal?.reportedReason ===
          "domain-blocked" ||
        (attempt.solutionVerified === true &&
          attempt.targetStatusCode !== undefined &&
          (TERMINAL_VERIFIED_TARGET_STATUSES.has(attempt.targetStatusCode) ||
            attempt.targetStatusCode === 401 ||
            attempt.targetStatusCode === 403 ||
            attempt.targetStatusCode === 429)),
    )
  );
}

export async function fetchAlternatePage(
  url: string,
  fetchImpl: typeof globalThis.fetch,
  budgetMs?: number,
): Promise<FetchResult<ScrappeyResponse> | undefined> {
  const alternate = await fetchFromScrapingBee(url, fetchImpl, budgetMs);
  if (alternate.outcome === "blocked") {
    return policyBlocked();
  }
  if (alternate.outcome !== "page") {
    return undefined;
  }
  return {
    ok: true,
    scrapingBeeMs: alternate.elapsedMs,
    data: {
      solution: {
        response: alternate.html,
        currentUrl: alternate.currentUrl,
        statusCode: alternate.statusCode,
      },
      timeElapsed: alternate.elapsedMs,
      targetStatusReported: true,
    },
  };
}
