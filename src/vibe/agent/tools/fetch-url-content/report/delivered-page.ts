/** The page the caller gets, and which lane delivered it after which failures. */

import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";

import { selectFetchUrlContent } from "../content-preview";
import type { FetchUrlContentGetResponseOutput } from "../definition";
import {
  firstLaneCarriedSiteAnswer,
  scraperFailureKind,
} from "../scraper/site-answer";
import type { FetchUrlOutcome } from "../scraper/types";
import type { FetchRun } from "./fetch-run";

export function reportDeliveredPage({
  startedAt,
  result,
  phases,
  targetHost,
  requestedPathTag,
  requestedUrlTag,
  scrapeCallerContext,
  lastCompletedLane,
  recordLaneTiming,
  logger,
  t,
  query,
}: FetchRun & {
  result: Extract<FetchUrlOutcome, { ok: true }>;
  query: string | undefined;
}): ResponseType<FetchUrlContentGetResponseOutput> {
  const {
    content: rawContent,
    url: fetchedUrl,
    statusCode,
    timeElapsed,
  } = result.data;
  const selectionStartedAt = performance.now();
  const processed = selectFetchUrlContent(rawContent, query);
  const selectionMs = Math.round(performance.now() - selectionStartedAt);
  const winner = phases.find(
    (attempt) => attempt.ok || attempt.mode === result.statuslessPageMode,
  );
  const directSuccess =
    result.directLane?.outcome === "recovered" ? result.directLane : undefined;
  if (winner) {
    recordLaneTiming(winner, winner.mode);
  } else if (directSuccess) {
    recordLaneTiming(lastCompletedLane, "direct");
  } else if (result.scrapingBeeMs !== undefined) {
    recordLaneTiming(lastCompletedLane, "scrapingbee");
  }

  const recoveredBy =
    (result.scrapingBeeMs !== undefined ? "scrapingbee" : winner?.mode) ??
    (directSuccess ? "direct" : undefined);
  // Cached pages have no lane and count for none.
  const pageOutcome =
    recoveredBy === "direct"
      ? phases.length > 0
        ? OperationalOutcome.FETCH_PAGE_DIRECT_BESIDE_SCRAPER
        : OperationalOutcome.FETCH_PAGE_DIRECT
      : recoveredBy === "browser"
        ? OperationalOutcome.FETCH_PAGE_BROWSER
        : recoveredBy === "request"
          ? OperationalOutcome.FETCH_PAGE_REQUEST
          : recoveredBy === "scrapingbee"
            ? OperationalOutcome.FETCH_PAGE_SCRAPINGBEE
            : undefined;
  if (pageOutcome) {
    logger.info(pageOutcome, { requestedUrlTag });
  }
  // The hedge intentionally cancels a lane after another lane supplies
  // a verified answer. That cancellation does not prove a fetch failed.
  // The Scrappey recovery counters require a failed lane and its actual
  // Scrappey winner; direct and secondary suppliers have different outcomes.
  const scraperWinner =
    winner?.ok && recoveredBy === winner.mode ? winner : undefined;
  const recoveredFrom = scraperWinner
    ? phases.find(
        (attempt) =>
          attempt.mode !== scraperWinner.mode &&
          !attempt.ok &&
          !attempt.cancelledByHedge,
      )
    : undefined;
  const cancelledHedge = scraperWinner
    ? phases.find(
        (attempt) =>
          attempt.mode !== scraperWinner.mode && attempt.cancelledByHedge,
      )
    : undefined;
  // Keep the lane decision with the supplier failure. The success counter
  // is a separate log and cannot explain the next repeat of this fingerprint.
  const recoveryLane = scraperWinner && {
    mode: scraperWinner.mode,
    startedAt: scraperWinner.startedAt,
    elapsedMs: scraperWinner.elapsedMs,
    hedgeStartedAtMs: scraperWinner.hedgeStartedAtMs,
    solutionVerified: scraperWinner.solutionVerified,
    targetStatusCode: statusCode,
    targetUrlRelation: scraperWinner.targetUrlEvidence?.reportedRelation,
    supplierRequestId: scraperWinner.supplierRequestId,
    supplierEdgeRay: scraperWinner.supplierEdgeRay,
  };
  // One delivered page is one row, however many supplier calls failed before
  // it (the request lane tries the normal and then the premium pool). The
  // first failure names the row, failedAttempts holds every one in full.
  const failedAttempts = phases.filter(
    (attempt) =>
      !attempt.ok &&
      !attempt.cancelledByHedge &&
      attempt.failureStage?.startsWith("proxy-") === true &&
      !firstLaneCarriedSiteAnswer(attempt, statusCode),
  );
  const firstFailure = failedAttempts[0];
  if (firstFailure) {
    const isTimeout =
      firstFailure.deadlineFired ||
      firstFailure.transportErrorName === "TimeoutError";
    logger.error("Fetch URL error", {
      provider: "scrappey",
      recovered: true,
      recoveredBy,
      failedAttemptCount: failedAttempts.length,
      failedAttempts,
      recoveryLane,
      laneMemory: result.laneMemory,
      requestModePreference: result.requestModePreference,
      // The occurrence ring retains only scalar fields.
      occurrenceEvidence: {
        targetHost,
        failedMode: firstFailure.mode,
        failedAttemptCount: failedAttempts.length,
        failedPool: firstFailure.providerStepEvidence?.premiumProxy
          ? "premium"
          : "normal",
        failedStage: firstFailure.failureStage,
        failedProxyCode: firstFailure.proxyErrorCode,
        failedUpstreamStatus: firstFailure.upstreamStatus,
        failedElapsedMs: firstFailure.elapsedMs,
        failedSupplierElapsedMs: firstFailure.proxyReportedElapsedMs,
        failedSupplierRequestId: firstFailure.supplierRequestId,
        failedSupplierSession:
          firstFailure.providerStepEvidence?.supplierSession,
        failedSupplierSessionId: firstFailure.supplierSessionId,
        failedSupplierErrorBody: firstFailure.supplierErrorBody,
        recoveredBy,
        recoveredElapsedMs:
          recoveredBy === "direct"
            ? directSuccess?.elapsedMs
            : recoveryLane?.elapsedMs,
        recoveredSupplierRequestId: recoveryLane?.supplierRequestId,
        recoveredTargetUrlRelation: recoveryLane?.targetUrlRelation,
        verifiedTargetStatus:
          recoveryLane?.solutionVerified || recoveredBy === "direct"
            ? statusCode
            : null,
        laneMemory: result.laneMemory,
        requestPreferenceSaved: result.requestModePreference?.saved,
      },
      scraperMode: firstFailure.mode,
      startedAt: firstFailure.startedAt,
      deadlineMs: firstFailure.deadlineMs,
      deadlineFired: firstFailure.deadlineFired,
      ...(firstFailure.deadlineAbortMs !== undefined && {
        deadlineAbortMs: firstFailure.deadlineAbortMs,
      }),
      failureStage: firstFailure.failureStage,
      failureKind: scraperFailureKind(firstFailure, isTimeout),
      upstreamStatus: firstFailure.upstreamStatus,
      targetStatusCode: firstFailure.targetStatusCode,
      solutionVerified: firstFailure.solutionVerified,
      proxyErrorCode: firstFailure.proxyErrorCode,
      ...(firstFailure.challengeMarker && {
        challengeMarker: firstFailure.challengeMarker,
      }),
      proxyBodyStatus: firstFailure.proxyBodyStatus,
      proxyBodyRead: firstFailure.proxyBodyRead,
      proxyReportedElapsedMs: firstFailure.proxyReportedElapsedMs,
      transportCode: firstFailure.transportCode,
      transportErrorName: firstFailure.transportErrorName,
      transportSyscall: firstFailure.transportSyscall,
      otherAttemptsAtStart: firstFailure.otherAttemptsAtStart,
      otherAttemptsAtFinish: firstFailure.otherAttemptsAtFinish,
      providerStepEvidence: firstFailure.providerStepEvidence,
      ...(result.directLane && { directLane: { ...result.directLane } }),
      elapsedMs: firstFailure.elapsedMs,
      isTimeout,
      targetHost,
      requestedPathTag,
      requestedUrlTag,
      scrapeCallerContext,
    });
  }

  if (directSuccess?.targetResetBeforeRetry) {
    logger.error("Fetch URL direct request reset before headers", {
      recovered: true,
      transportCode: "ECONNRESET",
      targetHost,
      requestedUrlTag,
      directLane: { ...directSuccess },
    });
  }
  // The direct lane reports "recovered" for every successful page, even
  // when it was the planned first or only lane. The recovery counter tracks
  // pages that needed it after a failed scraper attempt or account hold.
  if (
    directSuccess &&
    (result.scrappeyAccountHold ||
      phases.some((attempt) => !attempt.ok && !attempt.cancelledByHedge))
  ) {
    logger.info(OperationalOutcome.FETCH_DIRECT, {
      provider: "scrappey",
      targetHost,
      requestedPathTag,
      requestedUrlTag,
      directLane: { ...directSuccess },
      ...(result.scrappeyAccountHold && {
        scrappeyAccountHold: { ...result.scrappeyAccountHold },
      }),
      phases,
      cacheLookup: result.cacheLookup && { ...result.cacheLookup },
      scrapeCallerContext,
      htmlConversionMs: result.htmlConversionMs,
      selectionMs,
      elapsedMs: Date.now() - startedAt,
    });
  } else if (result.statuslessPageMode) {
    // No lane succeeded: the page is the verified one a lane sent without
    // the site's status. Counted on its own; before, it was counted as a
    // request-mode recovery whenever the browser attempt came first (alert
    // 2026-12-11 17:13: 20 "recovered via request mode" in hour 16 right
    // after r1211h restored the statusless-page keep).
    logger.info(OperationalOutcome.FETCH_STATUSLESS_PAGE, {
      provider: "scrappey",
      targetHost,
      requestedPathTag,
      requestedUrlTag,
      pageLane: result.statuslessPageMode,
      phases,
      scrapeCallerContext,
      elapsedMs: Date.now() - startedAt,
    });
  } else if (recoveredFrom) {
    // Keep the failed attempt visible even when the fallback delivered the page.
    const browserFailed = recoveredFrom.mode === "browser";
    logger.info(
      browserFailed
        ? OperationalOutcome.FETCH_REQUEST
        : OperationalOutcome.FETCH_BROWSER,
      {
        provider: "scrappey",
        targetHost,
        requestedPathTag,
        requestedUrlTag,
        failureKind: scraperFailureKind(
          recoveredFrom,
          recoveredFrom.deadlineFired ||
            recoveredFrom.transportErrorName === "TimeoutError",
        ),
        ...(browserFailed
          ? {
              browserFailureStage: recoveredFrom.failureStage ?? null,
              browserUpstreamStatus: recoveredFrom.upstreamStatus ?? null,
              browserTargetStatus: recoveredFrom.targetStatusCode ?? null,
            }
          : {
              requestFailureStage: recoveredFrom.failureStage ?? null,
              requestUpstreamStatus: recoveredFrom.upstreamStatus ?? null,
              requestTargetStatus: recoveredFrom.targetStatusCode ?? null,
            }),
        phases,
        cacheLookup: result.cacheLookup && { ...result.cacheLookup },
        requestModePreference: result.requestModePreference,
        scrapeCallerContext,
        htmlConversionMs: result.htmlConversionMs,
        selectionMs,
        elapsedMs: Date.now() - startedAt,
      },
    );
  } else if (cancelledHedge && scraperWinner) {
    logger.info(OperationalOutcome.FETCH_HEDGE_WON, {
      provider: "scrappey",
      targetHost,
      requestedPathTag,
      requestedUrlTag,
      winningMode: scraperWinner.mode,
      cancelledMode: cancelledHedge.mode,
      phases,
      requestModePreference: result.requestModePreference,
      scrapeCallerContext,
      elapsedMs: Date.now() - startedAt,
    });
  } else if (statusCode === 200 && scrapeCallerContext.hasAssistantTurn) {
    // The AI warning knows the total tool time. Record the source phases
    // for successful scrapes as well, including ephemeral turns.
    logger.info("[Fetch URL] AI tool returned page content", {
      requestedUrlTag,
      scrapeCallerContext,
      elapsedMs: Date.now() - startedAt,
      cacheLookup: result.cacheLookup && { ...result.cacheLookup },
      htmlConversionMs: result.htmlConversionMs,
      selectionMs,
      scraperAttempts: phases.map((attempt) => ({
        mode: attempt.mode,
        elapsedMs: attempt.elapsedMs,
        headersMs: attempt.headersMs,
        bodyMs: attempt.bodyMs,
        decodeMs: attempt.decodeMs,
        supplierElapsedMs: attempt.proxyReportedElapsedMs,
        supplierAntibotProvider: attempt.supplierAntibotProvider,
      })),
      laneMemory: result.laneMemory,
      returnedContentChars: processed.content.length,
    });
  }

  return success({
    success: true,
    message: t("get.success.detail", { url: fetchedUrl }),
    content: processed.content,
    fetchedUrl,
    statusCode,
    timeElapsed,
    truncated: processed.truncated,
    truncatedNote: processed.truncatedNote,
  });
}
