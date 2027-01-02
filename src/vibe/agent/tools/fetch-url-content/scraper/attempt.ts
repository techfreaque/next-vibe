/** One timed scraper attempt with its deadlines, cancellation and evidence. */

import "server-only";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";

import { requestLaneProxyCountry, requestScrappey } from "./request-scrappey";
import type { FetchUrlService } from "./service";
import {
  type FetchResult,
  type KeptStatuslessPage,
  type ScrapeAttempt,
  scrapeCompletionOrder,
  type ScrapeMode,
  SCRAPPEY_REQUEST_COMMAND,
  type ScrappeyAttemptResult,
  type ScrappeyResponse,
} from "./types";

let completedScrapeAttempts = 0;

export async function timedScrappeyAttempt(
  service: FetchUrlService,
  url: string,
  mode: ScrapeMode,
  fetchImpl: typeof globalThis.fetch,
  allowTargetErrorHtml: boolean,
  attempts: ScrapeAttempt[],
  kept: KeptStatuslessPage,
  cancel?: AbortSignal,
  hedgeStartedAtMs?: number,
  premiumProxy = false,
): Promise<FetchResult<ScrappeyResponse>> {
  const startedAt = performance.now();
  const modeDeadlineMs =
    mode === "browser"
      ? service.BROWSER_DEADLINE_MS
      : service.REQUEST_MODE_DEADLINE_MS;
  const deadlineMs =
    kept.endsAtMs === undefined
      ? modeDeadlineMs
      : Math.max(
          0,
          Math.min(modeDeadlineMs, Math.round(kept.endsAtMs - startedAt)),
        );
  const startedAtUtc = new Date().toISOString();
  const headersDeadline = AbortSignal.timeout(deadlineMs);
  const attemptDeadline = new AbortController();
  const deadline = attemptDeadline.signal;
  const signal = cancel ? combineAbortSignals([deadline, cancel]) : deadline;
  const headersAtStart = { ...service.scraperHeadersReceived };
  // Measure callback delivery separately from when the fetch settles.
  let deadlineAbortMs: number | undefined;
  const abortAttempt = (reason: DOMException | Error): void => {
    if (deadline.aborted) {
      return;
    }
    deadlineAbortMs = Math.round(performance.now() - startedAt);
    attemptDeadline.abort(reason);
  };
  const onHeadersDeadlineAbort = (): void => {
    abortAttempt(
      headersDeadline.reason instanceof Error
        ? headersDeadline.reason
        : new DOMException("The operation timed out.", "TimeoutError"),
    );
  };
  if (headersDeadline.aborted) {
    onHeadersDeadlineAbort();
  } else {
    headersDeadline.addEventListener("abort", onHeadersDeadlineAbort, {
      once: true,
    });
  }
  let bodyDeadline: AbortSignal | undefined;
  const onBodyDeadlineAbort = (): void => {
    abortAttempt(
      bodyDeadline?.reason instanceof Error
        ? bodyDeadline.reason
        : new DOMException("The operation timed out.", "TimeoutError"),
    );
  };
  const extendForBodyRead = (): void => {
    if (
      deadline.aborted ||
      cancel?.aborted ||
      service.BODY_READ_GRACE_MS <= 0
    ) {
      return;
    }
    const remainingMs = deadlineMs - (performance.now() - startedAt);
    if (remainingMs >= service.BODY_READ_GRACE_MS) {
      return;
    }
    headersDeadline.removeEventListener("abort", onHeadersDeadlineAbort);
    bodyDeadline = AbortSignal.timeout(service.BODY_READ_GRACE_MS);
    if (bodyDeadline.aborted) {
      onBodyDeadlineAbort();
    } else {
      bodyDeadline.addEventListener("abort", onBodyDeadlineAbort, {
        once: true,
      });
    }
  };
  const otherAttemptsAtStart = service.activeScrappeyAttempts++;
  // Capture the cancellation synchronously so the winner can return while
  // the losing transport finishes. Each hedged lane owns its attempt list.
  const attemptIndex = attempts.length;
  const recordHedgeCancel = (): void => {
    attempts[attemptIndex] = {
      [scrapeCompletionOrder]: ++completedScrapeAttempts,
      mode,
      ok: false,
      startedAt: startedAtUtc,
      elapsedMs: Math.round(performance.now() - startedAt),
      deadlineMs,
      deadlineFired: deadline.aborted,
      deadlineAbortMs,
      cancelledByHedge: !deadline.aborted,
      hedgeStartedAtMs,
      otherAttemptsAtStart,
    };
  };
  cancel?.addEventListener("abort", recordHedgeCancel, { once: true });
  let result: ScrappeyAttemptResult;
  try {
    result = await requestScrappey(
      service,
      url,
      signal,
      fetchImpl,
      mode,
      allowTargetErrorHtml,
      extendForBodyRead,
      deadline,
      premiumProxy,
    );
  } finally {
    service.activeScrappeyAttempts--;
    headersDeadline.removeEventListener("abort", onHeadersDeadlineAbort);
    bodyDeadline?.removeEventListener("abort", onBodyDeadlineAbort);
    cancel?.removeEventListener("abort", recordHedgeCancel);
  }
  const cancelledByHedge = cancel?.aborted === true && !deadline.aborted;
  // Other responses show whether this process received scraper headers
  // during the gap. A response here cannot establish this attempt's phase.
  const peerHeadersDuringAttempt =
    result.failureStage === "proxy-headers"
      ? {
          browser:
            service.scraperHeadersReceived.browser - headersAtStart.browser,
          request:
            service.scraperHeadersReceived.request - headersAtStart.request,
        }
      : undefined;
  attempts[attemptIndex] = {
    [scrapeCompletionOrder]:
      attempts[attemptIndex]?.[scrapeCompletionOrder] ??
      ++completedScrapeAttempts,
    mode,
    ok: result.ok,
    startedAt: startedAtUtc,
    elapsedMs: Math.round(performance.now() - startedAt),
    deadlineMs,
    deadlineFired:
      !cancelledByHedge &&
      ((!result.ok && result.deadlineFired === true) || deadline.aborted),
    deadlineAbortMs,
    ...(cancelledByHedge ? { cancelledByHedge } : {}),
    ...(hedgeStartedAtMs === undefined ? {} : { hedgeStartedAtMs }),
    otherAttemptsAtStart,
    otherAttemptsAtFinish: service.activeScrappeyAttempts,
    providerStepEvidence:
      result.ok && !premiumProxy
        ? undefined
        : {
            peerHeadersDuringAttempt,
            supplierError: result.supplierError,
            supplierAccessRefusal: result.supplierAccessRefusal,
            command: SCRAPPEY_REQUEST_COMMAND,
            requestTypeField: mode === "request" ? "request" : "omitted",
            proxyCountry: requestLaneProxyCountry(url, mode),
            ...(premiumProxy && { premiumProxy }),
            supplierRedirected: result.supplierRedirected,
            ...(result.supplierRequestId && {
              supplierRequestId: result.supplierRequestId,
            }),
            ...(result.supplierEdgeRay && {
              supplierEdgeRay: result.supplierEdgeRay,
            }),
            ...(result.supplierSession && {
              supplierSession: result.supplierSession,
            }),
          },
    failureStage: result.failureStage,
    headersMs: result.headersMs,
    bodyMs: result.bodyMs,
    bodyChars: result.bodyChars,
    decodeMs: result.decodeMs,
    decodeMode: result.decodeMode,
    decodeWorkerEvidence: result.decodeWorkerEvidence,
    transportCode: result.transportCode,
    transportErrorName: result.transportErrorName,
    transportSyscall: result.transportSyscall,
    proxyBodyRead: result.proxyBodyRead,
    proxyBodyDeclaredBytes: result.proxyBodyDeclaredBytes,
    proxyBodyEncoding: result.proxyBodyEncoding,
    proxyPageIssues: result.proxyPageIssues,
    invalidTargetStatusShape: result.invalidTargetStatusShape,
    proxyBodyStatus: result.proxyBodyStatus,
    proxyErrorCode: result.proxyErrorCode,
    proxyReportedElapsedMs: result.proxyReportedElapsedMs,
    supplierAntibotProvider: result.supplierAntibotProvider,
    supplierRequestId: result.supplierRequestId,
    supplierEdgeRay: result.supplierEdgeRay,
    // What Scrappey asks for with a report about a failed call.
    ...(!result.ok && {
      supplierSessionId: result.supplierSessionId,
      supplierErrorBody: result.supplierErrorBody,
    }),
    ...(!result.ok &&
      result.challengeMarker && { challengeMarker: result.challengeMarker }),
    solutionVerified: result.solutionVerified,
    upstreamStatus: result.upstreamStatus,
    targetStatusCode: result.targetStatusCode,
    targetNetworkFailure: result.targetNetworkFailure,
    targetUrlEvidence: result.targetUrlEvidence,
    error: result.ok ? undefined : result.error,
  };
  if (!result.ok && result.statuslessPage) {
    // The page stays out of the result, which reaches the logs.
    const { statuslessPage, ...failure } = result;
    kept.page = statuslessPage;
    kept.mode = mode;
    return failure;
  }
  return result;
}
