/** One call to Scrappey and what its answer means. */

import "server-only";

import { agentEnv } from "../../../env";
import { botChallengeMarker } from "../direct-first";
import { hostedFetchBlock } from "../hosted-policy";
import {
  recordScrappeySessionReceipt,
  SCRAPPEY_API_URL,
  scrappeySessionAvailability,
} from "../provider-receipts";
import { proxyCountryForHost } from "../proxy-country";
import { fetchUrlRejection } from "../public-url";
import {
  describeSupplierAccessRefusal,
  describeSupplierError,
  supplierErrorBody,
  targetNetworkFailure,
} from "../scrappey-envelope";
import { decodeScrappeyBody } from "../scrappey-response";
import { cacheKey } from "./page-cache";
import type { FetchUrlService } from "./service";
import { policyBlocked } from "./site-answer";
import {
  type ScrapeMode,
  SCRAPER_BROWSER_CHALLENGE_ERROR,
  type ScrapeResponseEvidence,
  SCRAPPEY_REQUEST_COMMAND,
  type ScrappeyAttemptResult,
  type TargetUrlEvidence,
} from "./types";

function describeScraperTransportError(
  error: Error,
): Pick<
  ScrapeResponseEvidence,
  "transportErrorName" | "transportCode" | "transportSyscall"
> {
  const { name } = error;
  let transportCode: string | undefined;
  let transportSyscall: ScrapeResponseEvidence["transportSyscall"];
  for (const source of [error.cause, error]) {
    if (!source || typeof source !== "object") {
      continue;
    }
    if (
      transportCode === undefined &&
      "code" in source &&
      typeof source.code === "string" &&
      /^(?:E[A-Z0-9_]{2,32}|UND_ERR_[A-Z_]{1,32}|CERT_HAS_EXPIRED|CERT_NOT_YET_VALID|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT_LOCALLY)$/.test(
        source.code,
      )
    ) {
      transportCode = source.code;
    }
    if (transportSyscall === undefined && "syscall" in source) {
      const { syscall } = source;
      if (
        syscall === "getaddrinfo" ||
        syscall === "connect" ||
        syscall === "read" ||
        syscall === "write"
      ) {
        transportSyscall = syscall;
      }
    }
  }
  return {
    transportCode,
    transportSyscall,
    transportErrorName:
      name === "AbortError" ||
      name === "TimeoutError" ||
      name === "TypeError" ||
      name === "Error"
        ? name
        : "other",
  };
}

/** Compare the target addresses without retaining their paths or query values. */
export function describeTargetUrl(
  requestUrl: string,
  reportedUrl: string | undefined,
): TargetUrlEvidence | undefined {
  const requested = URL.parse(requestUrl);
  if (!requested) {
    return undefined;
  }
  const reported = reportedUrl ? URL.parse(reportedUrl) : null;
  let reportedRelation: TargetUrlEvidence["reportedRelation"] = "unreported";
  if (reported?.protocol === "http:" || reported?.protocol === "https:") {
    if (reported.origin !== requested.origin) {
      reportedRelation = "different-origin";
    } else if (reported.pathname !== requested.pathname) {
      reportedRelation = "different-path";
    } else if (reported.search !== requested.search) {
      reportedRelation = "different-query";
    } else {
      reportedRelation = "same-url";
    }
  }
  return {
    reportedRelation,
    requestedPathDepth: Math.min(
      requested.pathname.split("/").filter(Boolean).length,
      16,
    ),
    requestedPathTag: cacheKey(requested.origin + requested.pathname),
    requestedHasQuery: requested.search.length > 0,
  };
}

/**
 * The request lane exits in the host's country (see proxy-country.ts): a
 * geofenced national site never answers the default pool. The browser lane
 * keeps the default pool, so sites reachable worldwide are unaffected.
 */
export function requestLaneProxyCountry(
  url: string,
  mode: ScrapeMode,
): string | undefined {
  if (mode !== "request") {
    return undefined;
  }
  try {
    return proxyCountryForHost(new URL(url).hostname);
  } catch {
    return undefined;
  }
}

export async function requestScrappey(
  service: FetchUrlService,
  url: string,
  signal: AbortSignal,
  fetchImpl: typeof globalThis.fetch,
  mode: ScrapeMode,
  allowTargetErrorHtml: boolean,
  onHeadersReceived?: () => void,
  /**
   * Ends the answer's read after headers. A hedge cancel then no longer
   * cuts it: the losing lane was already charged, and its session id (the
   * billing receipt) is in the body. Prod 2026-12-19 07:42 dGSfBngSWzxanUwe:
   * the browser lane won while the request lane read its 200 answer, the
   * read was cut and the charge kept no receipt.
   */
  bodySignal: AbortSignal = signal,
  /** Scrappey's premium proxy pool: passes anti-bot challenges the default
   * pool cannot (see hedgedScrappeyAttempts). */
  premiumProxy = false,
): Promise<ScrappeyAttemptResult> {
  const apiUrl = new URL(SCRAPPEY_API_URL);
  apiUrl.searchParams.set("key", agentEnv.SCRAPPEY_API_KEY ?? "");
  const proxyCountry = requestLaneProxyCountry(url, mode);
  const proxyStartedAt = performance.now();
  const evidence: ScrapeResponseEvidence = {};
  const transport = new AbortController();
  let headersIn = false;
  const onAbort = (): void => {
    if (!headersIn || bodySignal.aborted) {
      transport.abort(bodySignal.aborted ? bodySignal.reason : signal.reason);
    }
  };
  if (signal.aborted) {
    onAbort();
  } else {
    signal.addEventListener("abort", onAbort);
    // After a hedge cancel `signal` is spent and never reports the deadline.
    bodySignal.addEventListener("abort", onAbort);
  }

  try {
    const response = await fetchImpl(apiUrl.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cmd: SCRAPPEY_REQUEST_COMMAND,
        url: url,
        // "browser" is Scrappey's default; only the fallback names a mode.
        ...(mode === "request" ? { requestType: "request" } : {}),
        ...(proxyCountry ? { proxyCountry } : {}),
        ...(premiumProxy ? { premiumProxy: true } : {}),
      }),
      signal: transport.signal,
      redirect: "error",
    });
    headersIn = true;
    onHeadersReceived?.();
    service.scraperHeadersReceived[mode]++;
    const headersAt = performance.now();
    evidence.headersMs = Math.round(headersAt - proxyStartedAt);
    evidence.upstreamStatus = response.status;
    evidence.supplierRedirected = response.redirected;
    const receiptToken = /^[a-z0-9_.:-]{1,128}$/i;
    evidence.supplierRequestId = response.headers
      .get("x-request-id")
      ?.match(receiptToken)?.[0];
    evidence.supplierEdgeRay = response.headers
      .get("cf-ray")
      ?.match(receiptToken)?.[0];

    // Error bodies can contain target content, cookies and proxy details.
    // Keep only documented correlation and outcome fields.
    const contentLength = response.headers.get("content-length");
    if (contentLength && /^\d{1,15}$/.test(contentLength)) {
      evidence.proxyBodyDeclaredBytes = Number(contentLength);
    }
    const encoding =
      response.headers.get("content-encoding")?.toLowerCase() || "identity";
    evidence.proxyBodyEncoding =
      encoding === "identity" ||
      encoding === "gzip" ||
      encoding === "br" ||
      encoding === "deflate" ||
      encoding === "zstd"
        ? encoding
        : "other";
    let raw: string | undefined;
    try {
      raw = await response.text();
      evidence.proxyBodyRead = "complete";
    } catch (error) {
      evidence.proxyBodyRead = bodySignal.aborted ? "deadline" : "stream-error";
      if (error instanceof Error) {
        Object.assign(evidence, describeScraperTransportError(error));
      }
    }
    evidence.bodyMs = Math.round(performance.now() - headersAt);

    evidence.bodyChars = raw?.length;
    // Kept on a failed attempt only (attempt.ts).
    evidence.supplierErrorBody = supplierErrorBody(
      response.ok && raw && raw.length > 20_000 ? undefined : raw,
      agentEnv.SCRAPPEY_API_KEY,
    );
    const decoded =
      raw === undefined
        ? undefined
        : await decodeScrappeyBody(raw, response.ok, bodySignal);
    const envelope = decoded?.envelope;
    const page = envelope?.page;
    evidence.supplierSession = scrappeySessionAvailability(
      envelope?.status?.session,
    );
    if (evidence.supplierSession === "returned") {
      evidence.supplierSessionId = envelope?.status?.session;
    }
    await recordScrappeySessionReceipt(response, envelope?.status?.session, {
      bodyRead: evidence.proxyBodyRead ?? "stream-error",
      bodyChars: raw?.length ?? null,
      decode: decoded?.mode ?? "skipped",
      envelope: envelope?.outcome ?? "none",
      bodyStatus: envelope?.status?.data ?? envelope?.status?.status ?? null,
      hasStatusObject: envelope?.status !== undefined,
      hasPage:
        envelope?.page !== undefined || envelope?.statuslessPage !== undefined,
    });
    const reportedUrl =
      page?.solution.currentUrl ??
      envelope?.statuslessPage?.solution.currentUrl ??
      envelope?.status?.solution?.currentUrl;
    if (
      reportedUrl &&
      (hostedFetchBlock(reportedUrl) || fetchUrlRejection(reportedUrl))
    ) {
      return {
        ...policyBlocked(),
        proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
        deadlineFired: signal.aborted,
      };
    }
    if (decoded) {
      evidence.decodeMs = decoded.elapsedMs;
      evidence.decodeMode = decoded.mode;
      evidence.decodeWorkerEvidence = decoded.workerEvidence;
      evidence.proxyBodyRead =
        envelope?.outcome === "decoded"
          ? "complete"
          : envelope?.outcome === "invalid-json"
            ? "invalid-json"
            : signal.aborted
              ? "deadline"
              : "decode-worker-failed";
      const status = envelope?.status;
      evidence.proxyBodyStatus = status?.data ?? status?.status;
      evidence.proxyReportedElapsedMs = status?.timeElapsed;
      evidence.supplierAntibotProvider =
        status?.solution?.detectedAntibotProviders?.primaryProvider;
      evidence.proxyErrorCode = status?.error?.match(/\bCODE-\d{4}\b/)?.[0];
      evidence.supplierError = status?.error
        ? describeSupplierError(status.error)
        : undefined;
      evidence.targetStatusCode = status?.solution?.statusCode;
      evidence.solutionVerified = status?.solution?.verified;
      evidence.targetNetworkFailure = targetNetworkFailure(status?.error);
      evidence.invalidTargetStatusShape = envelope?.invalidTargetStatusShape;
      evidence.invalidTargetStatusValue = envelope?.invalidTargetStatusValue;
      if (
        response.ok &&
        evidence.solutionVerified === true &&
        evidence.targetStatusCode !== undefined
      ) {
        evidence.targetUrlEvidence = describeTargetUrl(
          url,
          status?.solution?.currentUrl,
        );
      }
    }

    const failure = {
      ...evidence,
      proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
      deadlineFired: signal.aborted,
    };

    if (!response.ok) {
      const supplierAccessRefusal =
        response.status === 401 ||
        response.status === 402 ||
        response.status === 403
          ? describeSupplierAccessRefusal(
              raw,
              envelope?.status?.error,
              response.headers,
            )
          : undefined;
      const target = evidence.targetStatusCode
        ? `Target HTTP ${evidence.targetStatusCode}.`
        : "No target HTTP status reported.";
      const verification =
        evidence.solutionVerified === false
          ? " Scraper solution unverified."
          : "";
      return {
        ...failure,
        supplierAccessRefusal,
        ok: false,
        // eslint-disable-next-line i18next/no-literal-string
        error: `Scrappey HTTP ${response.status}. ${target}${verification}`,
        failureStage: "proxy-status",
        // Scrappey's status is about OUR API call, not the target page (a
        // page 404 comes back as 200 + solution.statusCode). Only a rejected
        // URL (400/422) is the caller's; 401/402/403/429 mean our key,
        // balance or quota broke - those must stay errors.
        isCallerError: response.status === 400 || response.status === 422,
      };
    }

    const targetStatusCode = evidence.targetStatusCode;
    if (
      !allowTargetErrorHtml &&
      targetStatusCode === 204 &&
      evidence.solutionVerified === true &&
      evidence.proxyBodyStatus === "success"
    ) {
      return {
        ...failure,
        ok: false,
        // eslint-disable-next-line i18next/no-literal-string
        error: "Target HTTP 204.",
        failureStage: "target-no-content",
      };
    }
    // A verified 2xx whose body is empty is the site's answer, as on our
    // direct lane ("empty"). Prod QcokMklCh9bXmSHW 12-19: ntfy.sh poll of
    // an empty topic, 200 with 0 bytes; request mode logged "no content
    // received" as a supplier error while the browser wrapped the same
    // nothing in an HTML shell 35 s later.
    if (
      !allowTargetErrorHtml &&
      envelope?.emptyTargetBody === true &&
      targetStatusCode !== undefined &&
      targetStatusCode >= 200 &&
      targetStatusCode < 300 &&
      evidence.solutionVerified === true &&
      evidence.proxyBodyStatus === "success"
    ) {
      return {
        ...failure,
        ok: false,
        // eslint-disable-next-line i18next/no-literal-string
        error: `Target HTTP ${targetStatusCode} with an empty body.`,
        failureStage: "target-no-content",
      };
    }

    const targetRejected =
      targetStatusCode !== undefined && targetStatusCode >= 400;
    const rawTargetPage =
      targetRejected &&
      targetStatusCode !== 407 &&
      allowTargetErrorHtml &&
      page !== undefined;
    if (
      targetRejected &&
      targetStatusCode !== 407 &&
      !rawTargetPage &&
      evidence.solutionVerified !== false
    ) {
      return {
        ...failure,
        ok: false,
        // eslint-disable-next-line i18next/no-literal-string
        error: `Target HTTP ${targetStatusCode}.`,
        failureStage: "target-status",
      };
    }

    const reportedFailure =
      evidence.proxyBodyStatus !== undefined &&
      evidence.proxyBodyStatus !== "success";
    if (targetStatusCode === 407) {
      return {
        ...failure,
        ok: false,
        error: "Scrappey proxy authentication required",
        failureStage: "proxy-result",
      };
    }
    if (
      evidence.targetNetworkFailure &&
      (reportedFailure || evidence.solutionVerified === false)
    ) {
      return {
        ...failure,
        ok: false,
        error: "Scrappey reported a target connection failure",
        failureStage: "target-network",
      };
    }
    if (
      !rawTargetPage &&
      (reportedFailure || evidence.solutionVerified === false)
    ) {
      return {
        ...failure,
        ok: false,
        error: reportedFailure
          ? "Scrappey reported a failed request"
          : "Scrappey could not verify the page",
        failureStage: "proxy-result",
      };
    }

    // Verified, successful run with the page HTML but no target status
    // (prod KJUjRJn0, yM6fG744): the page may be the site's error page, so
    // the other lane still runs; this page is the answer only when that
    // lane cannot report a verified status either.
    const statuslessPage =
      !page &&
      evidence.solutionVerified === true &&
      evidence.proxyBodyStatus === "success" &&
      evidence.invalidTargetStatusShape === "missing" &&
      envelope?.statuslessPage
        ? {
            solution: {
              response: envelope.statuslessPage.solution.response,
              currentUrl: envelope.statuslessPage.solution.currentUrl ?? url,
              statusCode: 200,
            },
            timeElapsed:
              evidence.proxyReportedElapsedMs ?? failure.proxyElapsedMs,
            targetStatusReported: false,
          }
        : undefined;

    const answer = page ?? statuslessPage;
    const challengeMarker =
      answer && botChallengeMarker(answer.solution.response);
    if (answer && challengeMarker) {
      return {
        ...failure,
        challengeMarker,
        bodyChars: answer.solution.response.length,
        ok: false,
        error: SCRAPER_BROWSER_CHALLENGE_ERROR,
        failureStage: "proxy-result",
      };
    }

    if (!page) {
      return {
        ...failure,
        proxyPageIssues: envelope?.pageIssues,
        statuslessPage,
        ok: false,
        // eslint-disable-next-line i18next/no-literal-string
        error: "No content received from Scrappey API",
        isTimeout: evidence.proxyBodyRead === "deadline",
        failureStage: "proxy-body",
      };
    }

    // A delivered page is no error report.
    delete evidence.supplierSessionId;
    delete evidence.supplierErrorBody;
    return {
      ...evidence,
      ok: true,
      data: {
        solution: {
          ...page.solution,
          currentUrl: page.solution.currentUrl ?? url,
        },
        timeElapsed: evidence.proxyReportedElapsedMs ?? failure.proxyElapsedMs,
        targetStatusReported: true,
      },
    };
  } catch (error) {
    // Transport messages may echo the authenticated scraper URL.
    const isTimeout =
      signal.aborted ||
      (error instanceof Error &&
        (error.name === "AbortError" || error.name === "TimeoutError"));
    return {
      ...evidence,
      ...(error instanceof Error ? describeScraperTransportError(error) : {}),
      ok: false,
      error: isTimeout
        ? "Scrappey request timed out"
        : "Scrappey request failed",
      proxyElapsedMs: Math.round(performance.now() - proxyStartedAt),
      deadlineFired: signal.aborted,
      isTimeout,
      failureStage:
        evidence.upstreamStatus === undefined ? "proxy-headers" : "proxy-body",
    };
  } finally {
    signal.removeEventListener("abort", onAbort);
    bodySignal.removeEventListener("abort", onAbort);
  }
}
