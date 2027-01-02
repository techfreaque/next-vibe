/** Why no page came back: the site, the supplier or us, told to the caller and the log. */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { UNKNOWN_HOST_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
import { foreignScriptRejectionOutcome } from "next-vibe/logger/http-refusal";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpCallerForLogger,
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import { addressOrigin, countDeadAddress } from "../address-origin";
import type { FetchUrlContentGetResponseOutput } from "../definition";
import {
  DIRECT_FETCH_MAX_BYTES,
  DIRECT_FILE_MAX_BYTES,
  type DirectLaneEvidence,
  isRobotsPolicyReset,
  isTlsCertificateFailure,
} from "../direct-fetch";
import { isHostedFetch } from "../hosted-policy";
import type { FetchUrlContentT } from "../i18n";
import { type FetchCaller, mediaAddressAnswer } from "../media-address";
import { conversionFailure } from "../own-files";
import type { FetchUrlService } from "../scraper/service";
import {
  challengeWallBeatScrapers,
  fileOverReadCap,
  firstLaneCarriedSiteAnswer,
  isRetrievedRobotsDisallow,
  robotsPolicyTimedOut,
  scraperFailureKind,
  scraperFailuresExplainedBySiteOutage,
  siteFailedSlowerThanLaneWaited,
} from "../scraper/site-answer";
import type { FetchUrlOutcome, ScrapeAttempt } from "../scraper/types";
import { fetchSelfHostGuidance } from "../self-host-guidance";
import type { FetchRun } from "./fetch-run";

function targetRefusalMessage(
  statusCode: number | undefined,
  url: string,
  t: FetchUrlContentT,
): string | undefined {
  switch (statusCode) {
    case 204:
      return t("get.errors.target.noContent");
    case 400:
      return t("get.errors.target.badRequest");
    case 401:
      return t("get.errors.target.authenticationRequired");
    case 403:
      return t("get.errors.target.accessDenied");
    case 404:
      return t("get.errors.target.notFound");
    case 405:
      return t("get.errors.target.methodNotAllowed");
    case 522:
      return t("get.errors.timeout.detail", { url });
    default:
      // Any other verified answer (451, 410, 429, 502, 504, 565 ...) is
      // still the site's answer, not a fault of ours: same unbilled retry
      // message, without naming a status the locale texts do not cover.
      return statusCode !== undefined && statusCode >= 400 && statusCode < 600
        ? t("get.errors.target.httpStatus", { status: String(statusCode) })
        : undefined;
  }
}

function scraperAttemptExplainedByRefusal(
  attempt: ScrapeAttempt,
  statusCode: number,
  direct: DirectLaneEvidence | undefined,
  phases: readonly ScrapeAttempt[],
): boolean {
  if (
    attempt.upstreamStatus !== undefined &&
    attempt.upstreamStatus >= 400 &&
    attempt.upstreamStatus < 500
  ) {
    return false;
  }
  if (
    firstLaneCarriedSiteAnswer(attempt, statusCode) ||
    siteFailedSlowerThanLaneWaited(attempt, phases)
  ) {
    return true;
  }
  if (
    direct?.outcome !== "http-status" ||
    direct.status !== statusCode ||
    attempt.failureStage !== "proxy-status" ||
    attempt.upstreamStatus !== 500
  ) {
    return false;
  }
  const supplierError = attempt.providerStepEvidence?.supplierError;
  if (supplierError?.reportsInvalidCommand || supplierError?.mentionsProxy) {
    return false;
  }
  // CODE-0002 alone does not establish a site refusal. Count only the
  // attempt that actually carried the status confirmed by the direct lane.
  if (
    attempt.proxyErrorCode === "CODE-0002" &&
    attempt.targetStatusCode === statusCode &&
    (attempt.targetUrlEvidence === undefined ||
      attempt.targetUrlEvidence.reportedRelation === "same-url" ||
      attempt.targetUrlEvidence.reportedRelation === "unreported")
  ) {
    return true;
  }
  return (
    (statusCode === 403 || statusCode === 429) &&
    direct.challengeMarker === "cloudflare-challenge" &&
    supplierError?.reportsUnsolvedChallenge === true
  );
}

export async function reportFailedPage({
  url,
  startedAt,
  result,
  phases,
  targetHost,
  requestedPathTag,
  requestedUrlTag,
  toolCallTag,
  scrapeCallerContext,
  lastCompletedLane,
  recordLaneTiming,
  logger,
  t,
  fetchService,
  toolExecutionContext,
  caller,
  locale,
}: FetchRun & {
  result: Extract<FetchUrlOutcome, { ok: false }>;
  fetchService: FetchUrlService;
  toolExecutionContext: ToolExecutionContext;
  caller: FetchCaller | undefined;
  locale: CountryLanguage | undefined;
}): Promise<ResponseType<FetchUrlContentGetResponseOutput>> {
  logger.info(OperationalOutcome.FETCH_PAGE_NONE, { requestedUrlTag });
  const origin = addressOrigin(url, toolExecutionContext);
  const firstAttempt = phases[0];
  const firstStatus = firstAttempt?.targetStatusCode;
  const targetNoContent = result.failureStage === "target-no-content";
  // The fallback may fail at the proxy after the preferred mode received
  // a verified site response. Keep that status for the caller.
  // A failure of our scraper key or quota still takes precedence.
  const proxyFallbackFailed =
    phases.length > 1 &&
    result.failureStage?.startsWith("proxy-") &&
    (result.upstreamStatus === undefined ||
      (result.upstreamStatus >= 200 && result.upstreamStatus < 300) ||
      result.upstreamStatus >= 500);
  const priorVerifiedStatus =
    proxyFallbackFailed &&
    firstStatus !== undefined &&
    firstStatus >= 500 &&
    firstAttempt?.failureStage === "target-status" &&
    firstAttempt.solutionVerified === true
      ? firstStatus
      : undefined;
  // The site's own answer when the last lane to end failed at the
  // supplier: a status another lane verified (prod 1b013be3 12-11 17:48:
  // request lane verified 422, browser lane timed out, the caller was
  // told the service failed), else the status our direct fetch received
  // (prod 832da6df 17:32: both scraper lanes failed, the site answered
  // our own fetch 429).
  // A failure of our scraper key or quota (supplier 4xx) still takes
  // precedence, as for priorVerifiedStatus.
  const supplierKeyOrQuotaFailure =
    result.upstreamStatus !== undefined &&
    result.upstreamStatus >= 400 &&
    result.upstreamStatus < 500;
  const otherLaneSiteStatus =
    result.failureStage === "target-status" || supplierKeyOrQuotaFailure
      ? undefined
      : (phases.find(
          (phase) =>
            !phase.ok &&
            phase.failureStage === "target-status" &&
            phase.solutionVerified === true &&
            phase.targetStatusCode !== undefined &&
            phase.targetStatusCode !== 407,
        )?.targetStatusCode ??
        (result.directLane?.outcome === "http-status"
          ? result.directLane.status
          : undefined));
  const targetStatusCode =
    (targetNoContent || result.failureStage === "target-status") &&
    result.solutionVerified === true
      ? result.targetStatusCode
      : (priorVerifiedStatus ?? otherLaneSiteStatus);
  // Our own fetch met the site's broken certificate (expired, self-signed,
  // wrong host): the site is the cause, and the scraper lanes that failed
  // beside it could not load it either (prod 2026-12-15 rtsss.frsc.gov.ng,
  // CERT_HAS_EXPIRED on the direct lane, scraper HTTP 500/timeout).
  const directProvedTls = isTlsCertificateFailure(result.directLane);
  const directProvedUnknownHost =
    result.directLane?.outcome === "ssrf-refused" &&
    result.directLane.refusal === UNKNOWN_HOST_REFUSAL;
  const networkFailure =
    result.failureStage === "target-network"
      ? result.targetNetworkFailure
      : proxyFallbackFailed && firstAttempt?.failureStage === "target-network"
        ? firstAttempt.targetNetworkFailure
        : directProvedTls
          ? "tls"
          : directProvedUnknownHost
            ? "dns"
            : undefined;
  // Every lane hit its deadline before scraper headers while this process
  // received headers for other fetches, right after the same host
  // answered a verified 403/429: the site is holding our exits.
  const blockedAfterRefusal =
    targetStatusCode === undefined &&
    networkFailure === undefined &&
    result.isTimeout === true &&
    phases.length > 0 &&
    phases.every(
      (phase) =>
        !phase.ok &&
        phase.deadlineFired &&
        phase.failureStage === "proxy-headers",
    ) &&
    phases.some((phase) => {
      const peers = phase.providerStepEvidence?.peerHeadersDuringAttempt;
      return peers !== undefined && peers.browser + peers.request > 0;
    })
      ? fetchService.memory.recentHostRefusal(url)
      : undefined;
  const presentedStatusCode =
    targetStatusCode ?? blockedAfterRefusal?.statusCode;
  if (
    presentedStatusCode === 404 ||
    presentedStatusCode === 410 ||
    networkFailure === "dns"
  ) {
    countDeadAddress(
      origin,
      { targetHost, statusCode: presentedStatusCode },
      logger,
    );
  }
  const targetMessage = networkFailure
    ? t(`get.errors.target.network.${networkFailure}`)
    : targetNoContent && presentedStatusCode !== 204
      ? t("get.errors.target.emptyBody")
      : targetRefusalMessage(presentedStatusCode, url, t);
  const failureStage = result.htmlConversionDetail
    ? "html-conversion"
    : result.failureStage;
  const requestEvidence = {
    // Only our own lane ran when no scraper phase exists beside it.
    provider:
      result.directOnlyReason ||
      (phases.length === 0 && result.directLane !== undefined)
        ? "direct"
        : "scrappey",
    ...origin,
    attemptCount: phases.length,
    phases,
    laneMemory: result.laneMemory,
    ...(result.directOnlyReason && {
      directOnlyReason: result.directOnlyReason,
    }),
    cacheLookup: result.cacheLookup && { ...result.cacheLookup },
    requestModePreference: result.requestModePreference,
    ...(result.directLane && { directLane: { ...result.directLane } }),
    ...(result.scrappeyAccountHold && {
      scrappeyAccountHold: { ...result.scrappeyAccountHold },
    }),
    scrapeCallerContext,
    timeoutMs: fetchService.TIMEOUT,
    elapsedMs: Date.now() - startedAt,
    targetHost: result.urlRejection ? undefined : targetHost,
    requestedPathTag: result.urlRejection ? undefined : requestedPathTag,
    requestedUrlTag,
    refusalDetail: {
      firstAttemptMode: firstAttempt?.mode ?? null,
      finalAttemptMode: phases.at(-1)?.mode ?? null,
      verifiedTargetStatus: targetStatusCode ?? null,
      targetNetworkFailure: networkFailure ?? null,
      targetRefusalPresented: Boolean(targetMessage) && !targetNoContent,
    },
    // The latest sample keeps full lane timings. Keep the deciding signals
    // and any supplier receipts per occurrence, even when a group recurs.
    occurrenceEvidence: {
      ...origin,
      toolCallTag,
      failureStage,
      conversionStatus: result.htmlConversionDetail?.status,
      conversionStage:
        result.htmlConversionDetail?.workerEvidence?.conversionStage,
      conversionInputChars: result.htmlConversionDetail?.inputChars,
      targetHost: result.urlRejection ? undefined : targetHost,
      firstMode: firstAttempt?.mode,
      firstProxyCode: firstAttempt?.proxyErrorCode,
      firstUpstreamStatus: firstAttempt?.upstreamStatus ?? null,
      firstReportedTargetStatus: firstAttempt?.targetStatusCode ?? null,
      firstSolutionVerified: firstAttempt?.solutionVerified ?? null,
      firstSupplierRequestId:
        firstAttempt?.providerStepEvidence?.supplierRequestId,
      finalMode: lastCompletedLane?.mode,
      finalProxyCode: lastCompletedLane?.proxyErrorCode,
      finalUpstreamStatus: lastCompletedLane?.upstreamStatus ?? null,
      finalReportedTargetStatus: lastCompletedLane?.targetStatusCode ?? null,
      finalSolutionVerified: lastCompletedLane?.solutionVerified ?? null,
      finalSupplierRequestId:
        lastCompletedLane?.providerStepEvidence?.supplierRequestId,
      firstSupplierSessionId: firstAttempt?.supplierSessionId,
      firstSupplierErrorBody: firstAttempt?.supplierErrorBody,
      finalSupplierSessionId: lastCompletedLane?.supplierSessionId,
      finalSupplierErrorBody: lastCompletedLane?.supplierErrorBody,
      laneMemory: result.laneMemory,
      requestPreferenceSaved: result.requestModePreference?.saved,
      directOutcome: result.directLane?.outcome,
      directPhase: result.directLane?.phase,
      directRobotsStatus: result.directLane?.robotsStatus,
      directStatus: result.directLane?.status,
      directBodyDeclaredBytes: result.directLane?.bodyDeclaredBytes,
      directBodyBytes: result.directLane?.bodyBytes,
      directContentType: result.directLane?.contentType,
      directContentSniff: result.directLane?.contentSniff,
      directContentMagic: result.directLane?.contentMagic,
      verifiedTargetStatus: targetStatusCode ?? null,
      targetRefusalPresented: Boolean(targetMessage) && !targetNoContent,
    },
  };
  const evidence = {
    ...requestEvidence,
    urlRejection: result.urlRejection,
    scraperMode: phases.at(-1)?.mode ?? null,
    error: result.error,
    isTimeout: result.isTimeout ?? false,
    isCallerError: result.isCallerError ?? false,
    proxyElapsedMs: result.proxyElapsedMs,
    proxyBodyStatus: result.proxyBodyStatus,
    proxyErrorCode: result.proxyErrorCode,
    proxyBodyRead: result.proxyBodyRead,
    proxyBodyDeclaredBytes: result.proxyBodyDeclaredBytes,
    proxyBodyEncoding: result.proxyBodyEncoding,
    bodyChars: result.bodyChars,
    decodeMs: result.decodeMs,
    decodeMode: result.decodeMode,
    decodeWorkerEvidence: result.decodeWorkerEvidence,
    htmlConversionDetail: result.htmlConversionDetail,
    proxyPageIssues: result.proxyPageIssues,
    invalidTargetStatusShape: result.invalidTargetStatusShape,
    ...(result.challengeMarker && {
      challengeMarker: result.challengeMarker,
    }),
    targetStatusCode: result.targetStatusCode,
    solutionVerified: result.solutionVerified,
    deadlineFired: result.deadlineFired,
    upstreamStatus: result.upstreamStatus,
    failureStage,
    failureKind:
      result.htmlConversionDetail?.status ??
      (failureStage === "direct-fetch"
        ? result.directLane?.outcome
        : undefined) ??
      scraperFailureKind(result, result.isTimeout === true),
  };

  const loggedCause = (
    stage: string | undefined,
    kind: string,
    targetRefusalPresented = Boolean(targetMessage) && !targetNoContent,
  ): {
    failureStage: string | undefined;
    failureKind: string;
    occurrenceEvidence: typeof requestEvidence.occurrenceEvidence & {
      failureKind: string;
    };
  } => ({
    failureStage: stage,
    failureKind: kind,
    occurrenceEvidence: {
      ...requestEvidence.occurrenceEvidence,
      failureStage: stage,
      failureKind: kind,
      targetRefusalPresented,
    },
  });

  const scraperFailures = phases.filter(
    (attempt) => !attempt.ok && !attempt.cancelledByHedge,
  );
  const supplierFailures = scraperFailures.filter(
    (attempt) =>
      attempt.failureStage === undefined ||
      attempt.failureStage.startsWith("proxy-"),
  );
  const scrappeyHeadersDeadline =
    requestEvidence.provider === "scrappey" &&
    scraperFailures.some(
      (attempt) =>
        attempt.failureStage === "proxy-headers" && attempt.deadlineFired,
    );

  if (isRetrievedRobotsDisallow(result.directLane)) {
    // A retrieved policy is conclusive even when scraper lanes already
    // returned errors. Keep their evidence and present the site's policy.
    const robotsEvidence = {
      ...evidence,
      ...loggedCause("target-status", "robots-disallowed", true),
      refusalDetail: {
        ...evidence.refusalDetail,
        targetRefusalPresented: true,
      },
    };
    const supplierFailure = supplierFailures.at(-1);
    if (supplierFailure) {
      const failure = result.failureStage?.startsWith("proxy-")
        ? result
        : supplierFailure;
      const isTimeout =
        failure.deadlineFired || failure.transportErrorName === "TimeoutError";
      logger.error("Fetch URL error", {
        ...robotsEvidence,
        ...(failure === supplierFailure && supplierFailure),
        ...loggedCause(
          failure.failureStage,
          scraperFailureKind(failure, isTimeout),
          true,
        ),
        isTimeout,
        scraperMode: supplierFailure.mode,
      });
    }
    logger.info(OperationalOutcome.FETCH_ROBOTS_DISALLOWED, robotsEvidence);
    // The supplier error above includes the timed-out lane even when
    // another scraper produced the final failure.
    recordLaneTiming(
      lastCompletedLane,
      undefined,
      undefined,
      scrappeyHeadersDeadline,
    );
    return success(
      {
        message: t("get.errors.robotsDisallowed"),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  if (isRobotsPolicyReset(result.directLane)) {
    logger.error("Fetch URL error", {
      ...evidence,
      ...loggedCause("direct-fetch", "robots-connection-reset"),
    });
    recordLaneTiming(
      lastCompletedLane,
      undefined,
      undefined,
      scrappeyHeadersDeadline,
    );
    return success(
      {
        message: t("get.errors.robotsConnectionReset"),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  const direct = result.directLane;
  const directCorroboratedChallenge =
    direct?.outcome === "bot-challenge" &&
    direct.challengeMarker !== undefined &&
    phases.some(
      (attempt) =>
        attempt.solutionVerified &&
        attempt.challengeMarker === direct.challengeMarker,
    );
  const verifiedChallenge =
    directCorroboratedChallenge ||
    (phases.length > 0 &&
      phases.every(
        (attempt) => attempt.solutionVerified && attempt.challengeMarker,
      ));
  const targetBodyDeadline =
    direct?.outcome === "deadline" &&
    direct.phase === "target-body" &&
    (direct.targetHeadersReceived ?? 0) > 0 &&
    scraperFailuresExplainedBySiteOutage(phases);
  if (verifiedChallenge || targetBodyDeadline) {
    // A successful scraper envelope can contain a verification page.
    // A direct response with headers can still stall while sending bytes.
    // Preserve the failed lanes and tell the caller where the fetch stopped.
    logger.error("Fetch URL error", {
      ...evidence,
      ...loggedCause(
        verifiedChallenge ? "target-verification" : "target-network",
        verifiedChallenge ? "browser-verification" : "body-deadline",
      ),
    });
    recordLaneTiming(
      lastCompletedLane,
      undefined,
      undefined,
      verifiedChallenge && scrappeyHeadersDeadline,
    );
    return success(
      {
        message: verifiedChallenge
          ? t("get.errors.target.browserVerification")
          : t("get.errors.target.network.timeout"),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  if (targetMessage) {
    const siteRefusal = {
      statusCode: presentedStatusCode,
      networkFailure,
      ...(blockedAfterRefusal && { blockedAfterRefusal }),
    };
    if (targetStatusCode === 403 || targetStatusCode === 429) {
      fetchService.memory.rememberHostRefusal(url, targetStatusCode);
    }
    const unexplainedFailures = supplierFailures.filter(
      (attempt) =>
        targetStatusCode === undefined ||
        !scraperAttemptExplainedByRefusal(
          attempt,
          targetStatusCode,
          direct,
          phases,
        ),
    );
    const supplierFailure = unexplainedFailures.at(-1);
    const independentResultFailure =
      !targetNoContent &&
      !directProvedUnknownHost &&
      unexplainedFailures.length === supplierFailures.length &&
      result.failureStage !== "target-status" &&
      result.failureStage !== "target-network";
    const failure =
      !blockedAfterRefusal && !directProvedTls
        ? independentResultFailure
          ? result
          : supplierFailure
        : undefined;
    if (failure) {
      const isTimeout =
        failure.deadlineFired ||
        failure.transportErrorName === "TimeoutError" ||
        (failure === result && result.isTimeout === true);
      logger.error("Fetch URL error", {
        ...evidence,
        ...(failure === supplierFailure && supplierFailure),
        siteRefusal,
        scraperMode:
          failure === supplierFailure
            ? supplierFailure?.mode
            : evidence.scraperMode,
        isTimeout,
        ...loggedCause(
          failure === result ? failureStage : failure.failureStage,
          failure === result && result.htmlConversionDetail
            ? evidence.failureKind
            : scraperFailureKind(failure, isTimeout),
        ),
      });
    }
    if (challengeWallBeatScrapers(direct, phases)) {
      await fetchService.memory.rememberChallengeWall(url);
    }
    if (targetNoContent) {
      logger.info(OperationalOutcome.FETCH_NO_CONTENT, requestEvidence);
    } else {
      logger.info("[Fetch URL] Site returned a refusal", {
        ...evidence,
        ...loggedCause(
          networkFailure ? "target-network" : "target-status",
          blockedAfterRefusal
            ? "blocked-after-refusal"
            : (networkFailure ?? `http-${targetStatusCode ?? "unknown"}`),
        ),
        targetStatusCode,
        ...(blockedAfterRefusal && { blockedAfterRefusal }),
      });
    }
    // The site's refusal is the answer the caller gets; the time to it
    // was spent at the supplier and the site (prod ppUNMVzo 12-11 16:41:
    // two 50 s fetches answered 504 and 403 were reported as our own slow
    // tool execution because only page answers carried lane timing).
    const answeringLane = phases.findLast(
      (attempt) =>
        targetStatusCode !== undefined &&
        attempt.targetStatusCode === targetStatusCode &&
        attempt.solutionVerified === true,
    );
    const timingLane = answeringLane ?? lastCompletedLane;
    if (timingLane || result.directLane) {
      recordLaneTiming(
        timingLane,
        answeringLane?.mode ??
          (result.directLane?.outcome === "http-status" ? "direct" : undefined),
        presentedStatusCode,
        failure !== undefined && scrappeyHeadersDeadline,
      );
    }
    if (
      isHostedFetch() &&
      (presentedStatusCode === 401 ||
        presentedStatusCode === 403 ||
        presentedStatusCode === 429 ||
        presentedStatusCode === 503)
    ) {
      return fetchSelfHostGuidance({
        url,
        startedAt,
        statusCode: presentedStatusCode,
        locale,
        t,
        detail: targetMessage,
      });
    }
    return success(
      {
        message: targetMessage,
        content: "",
        fetchedUrl: url,
        statusCode: presentedStatusCode,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  if (
    result.directLane?.outcome === "robots-unavailable" &&
    result.directLane.robotsUnavailableReason === "server-error" &&
    scraperFailuresExplainedBySiteOutage(phases)
  ) {
    // The site's own server answered robots.txt with a 5xx and no cached
    // policy grants stale-if-error. RFC 9309 makes that a full disallow
    // for every crawler and every provider, so no lane of ours could
    // have read the page; the caller gets "robots.txt unavailable"
    // (prod 2026-12-17 -2psmz: crt.sh robots.txt 502, 5 error rows).
    // Scraper lanes that ran first count as the same outage only when
    // they never got an answer either (deadline without a response,
    // cancelled, or a target network failure): prod yM6fG744NllD3z5M
    // 12-19, robots.txt 522 (origin down) while both scraper lanes ran
    // to their deadlines. A supplier error (CODE-xxxx, auth, proxy
    // status) is ours and keeps the error row.
    // Oversized, challenge and timed-out robots reads keep the error.
    logger.info("[Fetch URL] Site returned a refusal", {
      ...evidence,
      ...loggedCause("target-network", "robots-server-error", true),
    });
    return success(
      {
        message: t("get.errors.robotsUnavailable"),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  const robotsSilent =
    result.directLane?.outcome === "deadline" &&
    result.directLane?.phase === "robots-request" &&
    result.directLane.robotsHeadersReceived === 0 &&
    result.directLane.robotsUrlChecks?.lastDnsOutcome === "resolved";
  if (
    robotsSilent &&
    ((phases.length === 0 &&
      failureStage === "direct-fetch" &&
      (result.directLane?.peerDirectHeadersDuringRobots ?? 0) > 0) ||
      (phases.some((attempt) => attempt.cancelledByHedge !== true) &&
        scraperFailuresExplainedBySiteOutage(phases)))
  ) {
    // The site's server sent nothing for robots.txt until the deadline,
    // while other sites answered this process in the same window: our
    // network worked, the site did not answer (prod SEaaXprUZFxMoU8p: a
    // host silent for 25 s, also from outside). RFC 9309 treats an
    // unreachable robots.txt as a full disallow, so no lane could have
    // read the page. The other comparison is Scrappey's network: every
    // scraper lane also got no answer before its deadline (or a target
    // network failure), so two separate networks reached nothing (prod
    // yM6fG744NllD3z5M 2026-12-19 12:36: libgen.is, DNS resolved, robots
    // silent 25 s, browser lane silent 50 s, request lane 25 s; a curl
    // from outside timed out connecting too). A silent robots.txt with no
    // other traffic to compare, or next to a supplier error, keeps the
    // error.
    logger.info("[Fetch URL] Site returned a refusal", {
      ...evidence,
      ...loggedCause("target-network", "robots-no-response", true),
    });
    return success(
      {
        message: t("get.errors.target.network.timeout"),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }

  if (
    direct?.outcome === "unsupported-content-type" &&
    supplierFailures.length === 0
  ) {
    const media = await mediaAddressAnswer({
      url,
      mimeType: direct.contentType,
      bytes: direct.bodyDeclaredBytes ?? direct.bodyBytes,
      startedAt,
      t,
      caller,
    });
    if (media) {
      // The address works and the caller learns which tool opens it.
      logger.info("[Fetch URL] Address is a media file", evidence);
      return media;
    }
  }

  const isWarn = result.isCallerError;
  // A caller error from a script that is provably not our client (prod
  // KNanWBxhB-EYYNPO: curl probing localtest.me through the scraper) got
  // its 400; it is counted. Our clients' caller errors keep the warning.
  const scriptedOutcome = isWarn
    ? foreignScriptRejectionOutcome(httpCallerForLogger(logger))
    : null;
  const logMessage = result.urlRejection
    ? "[Fetch URL] Target rejected"
    : "Fetch URL error";
  if (scriptedOutcome !== null) {
    logger.info(scriptedOutcome, evidence);
  } else if (isWarn) {
    logger.warn(logMessage, evidence);
  } else {
    logger.error(logMessage, {
      ...evidence,
      ...loggedCause(evidence.failureStage, evidence.failureKind),
    });
  }

  if (result.isCallerError) {
    return withRouteFailureSource(
      fail({
        message: t("get.errors.internal.detail", { message: result.error }),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      }),
      "handler-result",
      result.urlRejection
        ? `fetch-target-${result.urlRejection}`
        : "fetch-caller-error",
    );
  }

  // The "Fetch URL error" row above is this failure's record, with every
  // phase. The HTTP layer's "API Error" companion only repeated it under
  // the same requestId (prod zJjeV3HL 08:23: a script's GET of a page
  // whose request lane hit its deadline).
  const supplierFailed =
    result.isTimeout === true ||
    (result.failureStage !== undefined &&
      result.failureStage !== "target-status");
  if (lastCompletedLane || result.directLane) {
    recordLaneTiming(
      lastCompletedLane,
      undefined,
      undefined,
      // The failure includes every lane. A request-mode error can name
      // the final result while the browser lane accounts for the wait.
      logMessage === "Fetch URL error" && scrappeyHeadersDeadline,
    );
  }
  const directOutcome = result.directOnlyReason
    ? result.directLane?.outcome
    : undefined;
  const emptyDirectStatus =
    directOutcome === "empty" ? result.directLane?.status : undefined;
  let directMessage: string | undefined;
  switch (directOutcome) {
    case "empty":
      directMessage =
        emptyDirectStatus === 204
          ? t("get.errors.target.noContent")
          : t("get.errors.target.emptyBody");
      break;
    case "robots-disallowed":
      directMessage = t("get.errors.robotsDisallowed");
      break;
    case "robots-unavailable":
      directMessage = t("get.errors.robotsUnavailable");
      break;
    case "deadline":
      if (robotsPolicyTimedOut(result.directLane)) {
        directMessage = t("get.errors.robotsUnavailable");
      }
      break;
    case "bot-challenge":
      directMessage = t("get.errors.target.browserVerification");
      break;
    case "unsupported-content-type":
      directMessage =
        (result.directLane?.bodyDeclaredBytes ?? 0) > DIRECT_FILE_MAX_BYTES
          ? t("get.errors.saveTo.tooLarge", {
              limit: DIRECT_FILE_MAX_BYTES / (1024 * 1024),
            })
          : t("get.errors.directUnsupportedContent");
      break;
    case "too-large":
      if (fileOverReadCap(result.directLane)) {
        const saveLimit = DIRECT_FILE_MAX_BYTES / (1024 * 1024);
        directMessage =
          (result.directLane?.bodyBytes ?? 0) > DIRECT_FILE_MAX_BYTES
            ? t("get.errors.saveTo.tooLarge", { limit: saveLimit })
            : t("get.errors.directFileOverReadCap", {
                limit: DIRECT_FETCH_MAX_BYTES / (1024 * 1024),
                saveLimit,
              });
      }
      break;
  }
  if (directMessage) {
    return success(
      {
        message: directMessage,
        content: "",
        fetchedUrl: url,
        statusCode: emptyDirectStatus,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }
  if (result.htmlConversionDetail) {
    const failure = conversionFailure(
      result.error,
      result.htmlConversionDetail.status,
      result.htmlConversionDetail.inputChars,
      t,
    );
    markHttpRefusalReported(failure);
    return failure;
  }
  // The scraper names the site as the blocker (CODE-0002) and the site refused
  // this host a moment ago. Our own fetch is skipped for such a host, so without
  // this the caller reads a passing fault and asks for address after address
  // (prod 2027-01-02 aBqiM7, 9 calls on one host). The error above stays.
  const heldRefusal =
    result.proxyErrorCode === "CODE-0002"
      ? fetchService.memory.recentHostRefusal(url)
      : undefined;
  const heldMessage =
    heldRefusal && targetRefusalMessage(heldRefusal.statusCode, url, t);
  if (heldRefusal && heldMessage) {
    return isHostedFetch()
      ? fetchSelfHostGuidance({
          url,
          startedAt,
          statusCode: heldRefusal.statusCode,
          locale,
          t,
          detail: heldMessage,
        })
      : success(
          {
            message: heldMessage,
            content: "",
            fetchedUrl: url,
            statusCode: heldRefusal.statusCode,
            timeElapsed: Date.now() - startedAt,
          },
          { isErrorResponse: true },
        );
  }
  if (isHostedFetch() && supplierFailed) {
    return fetchSelfHostGuidance({
      url,
      startedAt,
      statusCode: 502,
      locale,
      t,
      detail: t("get.errors.scraperUnavailable"),
    });
  }
  const failure = supplierFailed
    ? fail({
        message: t("get.errors.scraperUnavailable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      })
    : fail({
        message: t("get.errors.internal.detail", { message: result.error }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
  markHttpRefusalReported(failure);
  return failure;
}
