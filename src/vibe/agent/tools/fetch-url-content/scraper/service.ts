/** Reads one page: cache, our own fetch, the scraper lanes, then Markdown. */

import "server-only";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import {
  checkPublicHttpUrl,
  UNKNOWN_HOST_REFUSAL,
} from "next-vibe/core/utils/ssrf-guard";

import { agentEnv } from "../../../env";
import {
  type DirectLaneEvidence,
  type DirectLaneResult,
  fetchDirect,
  hostedRenderRedirectBlocked,
  isRobotsPolicyReset,
  skipsHtmlConversion,
  targetRefusedByPolicy,
} from "../direct-fetch";
import {
  DIRECT_FIRST_DEADLINE_MS,
  isDirectBlock,
  isHostWideDirectBlock,
} from "../direct-first";
import { hostedFetchBlock, isHostedFetch } from "../hosted-policy";
import { convertHtmlInWorker } from "../html-conversion";
import {
  isBrowserCode0021Failure,
  isBrowserMissingTargetStatusFailure,
  isBrowserProxyAuthenticationFailure,
  isBrowserTransportDeadline,
  isReusableRequestOutcome,
  isSupplierAccountRefusal,
} from "./attempt-outcome";
import { LaneMemory } from "./lane-memory";
import { fetchFromScrappey } from "./lanes";
import {
  CACHE_READ_FAILED,
  cachedResult,
  cacheKey,
  HotPageCache,
  readFromCacheWithinBudget,
  writeToCache,
} from "./page-cache";
import { fetchAlternatePage, secondaryProviderEligible } from "./second-vendor";
import {
  policyBlocked,
  robotsForbidsRead,
  robotsPolicyTimedOut,
  validateUrl,
} from "./site-answer";
import { directLaneEligible } from "./stand-in";
import type {
  CacheLookupEvidence,
  FetchResult,
  FetchUrlOutcome,
  RequestModePreferenceEvidence,
  ScrapeAttempt,
  ScrapeMode,
  ScrappeyResponse,
} from "./types";

/** The value, or undefined when it takes longer than `ms`. */
async function settledWithin<T>(
  value: Promise<T>,
  ms: number,
): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), ms);
  });
  try {
    return await Promise.race([value, late]);
  } finally {
    clearTimeout(timer);
  }
}

export class FetchUrlService {
  /**
   * Scrappey solves anti-bot pages in a real browser; ordinary pages (Google
   * Books, Open Library, fandom wikis, AliExpress) regularly passed 30 s, and
   * every such run came back as a timeout (prod error log, Aug-Nov 2026).
   * Browser and plain-request headers have separate limits. Each can then
   * use its body-read grace period after headers arrive.
   */
  readonly BROWSER_DEADLINE_MS = 50_000;
  /** Plain-request fallback: no rendering, so a page answers in seconds. */
  readonly REQUEST_MODE_DEADLINE_MS = 25_000;
  /**
   * Once Scrappey has already sent response headers (e.g. an HTTP 200 body
   * arriving right before the headers deadline), guarantee enough room to
   * finish reading and decoding the response body instead of aborting mid-read.
   */
  readonly BODY_READ_GRACE_MS = 10_000;
  /** Budget used to calculate the time left for alternate fetch lanes. */
  readonly TIMEOUT = this.BROWSER_DEADLINE_MS + this.REQUEST_MODE_DEADLINE_MS;
  /**
   * A browser run with no answer after this long is quiet: request mode then
   * starts beside it and the first verified answer wins (orchestrator
   * 2026-12-06). Prod 2026-12-05/06: browser successes answered in
   * 9.5-27.8 s (median ~13 s), while quiet browser runs on first-visit hosts
   * sat until the 50 s deadline and request mode then returned the page in
   * 2.8-4 s (kHcXkgXx1GUp5HH9 slow turns). Nothing is aborted on this mark;
   * it only starts the second lane. A verified denial in request mode can
   * skip the hedge on the same URL while the browser route still works.
   */
  readonly BROWSER_QUIET_HEDGE_MS = 12_000;
  /**
   * Start our own plain fetch with the first scraper lane (see
   * hedgedScrappeyAttempts). Lane-sequencing tests switch it off so their
   * scripted fetch answers reach the lane under test.
   */
  readonly EARLY_DIRECT_PROBE = true;
  /** How long a second vendor waits for our own running fetch's verdict. */
  readonly OWN_FETCH_VERDICT_MS = 3_000;
  /**
   * Short probe hold after Scrappey refuses our proxy account (401/402/403 at
   * proxy-status with no target status, prod NFPgzcwOJ1 2026-12-13/14: 112+
   * consecutive 403s across unrelated hosts). During the hold, fetches skip
   * hammering Scrappey and go straight to `fetchDirect(url)`. When the hold
   * expires, the next fetch probes Scrappey once so recovery is automatic and
   * an ongoing outage still surfaces a fresh error per probe window.
   */
  private readonly SCRAPPEY_ACCOUNT_HOLD_MS = 5 * 60 * 1000;
  private scrappeyAccountHold: {
    until: number;
    upstreamStatus: number;
  } | null = null;
  activeScrappeyAttempts = 0;
  readonly scraperHeadersReceived: Record<ScrapeMode, number> = {
    browser: 0,
    request: 0,
  };
  readonly memory = new LaneMemory();
  private readonly hotCache = new HotPageCache();

  /** Clear any active Scrappey account hold (tests and explicit resets). */
  clearScrappeyAccountHold(): void {
    this.scrappeyAccountHold = null;
  }

  private activeScrappeyAccountHold(): {
    until: number;
    upstreamStatus: number;
  } | null {
    if (!this.scrappeyAccountHold) {
      return null;
    }
    if (this.scrappeyAccountHold.until <= Date.now()) {
      this.scrappeyAccountHold = null;
      return null;
    }
    return this.scrappeyAccountHold;
  }

  async fetchUrl(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    checkHostedRedirects = false,
  ): Promise<FetchUrlOutcome> {
    const validateResult = validateUrl(url);
    if (!validateResult.ok) {
      return validateResult;
    }
    if (hostedFetchBlock(url)) {
      return policyBlocked();
    }

    // Reuse a freshly scraped page while its shared storage write finishes,
    // even if enumerating the shared cache is currently slow.
    const urlKey = cacheKey(url);
    const cacheStartedAt = performance.now();
    const hot = this.hotCache.read(urlKey);
    if (hot !== undefined) {
      return cachedResult(url, hot, {
        elapsedMs: Math.round(performance.now() - cacheStartedAt),
        outcome: "hit",
        source: "memory",
      });
    }

    const { cached, phase } = await readFromCacheWithinBudget(url);
    const cacheLookup: CacheLookupEvidence = {
      elapsedMs: Math.round(performance.now() - cacheStartedAt),
      source: "storage",
      phase,
      outcome:
        cached === undefined
          ? "deadline"
          : cached === CACHE_READ_FAILED
            ? "read-failed"
            : cached === null
              ? "miss"
              : "hit",
    };
    if (typeof cached === "string") {
      return cachedResult(url, cached, cacheLookup);
    }

    const preference = await this.memory.requestModeUrls.until(
      urlKey,
      Date.now(),
    );
    const remaining = preference === undefined ? null : preference - Date.now();
    const preferRequest = remaining !== null && remaining > 0;
    const requestModePreference: RequestModePreferenceEvidence = {
      prior:
        preference === undefined
          ? "absent"
          : preferRequest
            ? "active"
            : "expired",
      saved: false,
      remainingMsAtStart: remaining,
      // Shared across nodes now (requestModeUrls): no local count to report.
      trackedUrlsAtStart: 0,
      retiredBy: null,
      evictionCount: 0,
      directFirst: null,
    };
    const hosted = isHostedFetch();
    const useScrappey = hosted && Boolean(agentEnv.SCRAPPEY_API_KEY);
    const useScrapingBee = hosted && Boolean(agentEnv.SCRAPINGBEE_API_KEY);
    const directOnly = !useScrappey && !useScrapingBee;
    const activeHold = useScrappey ? this.activeScrappeyAccountHold() : null;
    let scrappeyResponse: ScrappeyResponse;
    let directLane: DirectLaneEvidence | undefined;
    let holdEvidence: { status: number; remainingMs: number } | undefined;
    let scrappeyResult: FetchResult<ScrappeyResponse>;
    let firstAttempt: ScrapeAttempt | undefined;
    let secondAttempt: ScrapeAttempt | undefined;

    const accountHoldDirect =
      activeHold !== null && this.memory.recentHostRefusal(url) === undefined;
    let directFirstResult: DirectLaneResult | undefined;
    const directFirstSource =
      accountHoldDirect || directOnly
        ? undefined
        : await this.memory.directFirstSource(url);
    if (directFirstSource !== undefined) {
      directFirstResult = await fetchDirect(
        url,
        fetchImpl,
        DIRECT_FIRST_DEADLINE_MS,
      );
      if (directFirstResult.ok) {
        if (directFirstSource === "challenge-wall") {
          await this.memory.challengeWallUrls.forget(urlKey);
        } else {
          await this.memory.learnDirectFirstHost(url);
        }
      } else {
        if (targetRefusedByPolicy(directFirstResult.evidence)) {
          return policyBlocked();
        }
        const blocked = isDirectBlock(directFirstResult.evidence);
        if (isHostWideDirectBlock(directFirstResult.evidence)) {
          await this.memory.forgetDirectFirstHost(url);
        }
        requestModePreference.directFirst = {
          source: directFirstSource,
          outcome: directFirstResult.evidence.outcome,
          status: directFirstResult.evidence.status ?? null,
          blocked,
        };
        const robotsPolicyFailed =
          directFirstResult.evidence.outcome === "robots-disallowed" ||
          directFirstResult.evidence.outcome === "robots-unavailable" ||
          robotsPolicyTimedOut(directFirstResult.evidence) ||
          isRobotsPolicyReset(directFirstResult.evidence);
        const unsupportedFile =
          directFirstResult.evidence.outcome === "unsupported-content-type";
        if (robotsPolicyFailed || unsupportedFile) {
          // A direct 2xx already identified a file the page reader cannot
          // open. Hand the caller the download guidance without rendering it.
          return {
            ok: false,
            error: "Direct fetch could not read the page",
            failureStage: "direct-fetch",
            isCallerError: false,
            isTimeout: robotsPolicyTimedOut(directFirstResult.evidence),
            cacheLookup,
            requestModePreference,
            directLane: directFirstResult.evidence,
            directOnlyReason: unsupportedFile
              ? "unsupported-content-type"
              : "robots-policy",
          };
        }
        if (
          directFirstSource === "seed" &&
          directFirstResult.evidence.outcome === "http-status" &&
          (directFirstResult.evidence.status === 404 ||
            directFirstResult.evidence.status === 410)
        ) {
          // A static file host without bot protection says the file does not
          // exist. No scraper can find it (prod yM6fG744 2026-12-26: a 404
          // from raw.githubusercontent.com went through two scraper lanes and
          // answered the same 404 after 32 s).
          return {
            ok: false,
            error: `Target HTTP ${directFirstResult.evidence.status}.`,
            failureStage: "target-status",
            targetStatusCode: directFirstResult.evidence.status,
            solutionVerified: true,
            isCallerError: false,
            isTimeout: false,
            cacheLookup,
            requestModePreference,
            directLane: directFirstResult.evidence,
          };
        }
      }
    }

    if (activeHold && accountHoldDirect) {
      holdEvidence = {
        status: activeHold.upstreamStatus,
        remainingMs: Math.max(0, activeHold.until - Date.now()),
      };
    }
    if (directOnly || (holdEvidence && !useScrapingBee)) {
      const direct: DirectLaneResult = await fetchDirect(
        url,
        fetchImpl,
        this.REQUEST_MODE_DEADLINE_MS,
      );
      if (!direct.ok) {
        if (direct.evidence.outcome === "policy-blocked") {
          return policyBlocked();
        }
        return {
          ok: false,
          error: "Direct fetch could not read the page",
          failureStage: holdEvidence
            ? "proxy-status"
            : direct.evidence.outcome === "http-status"
              ? "target-status"
              : "direct-fetch",
          upstreamStatus: holdEvidence?.status,
          targetStatusCode: direct.evidence.status,
          solutionVerified: holdEvidence
            ? undefined
            : direct.evidence.outcome === "http-status",
          isCallerError: false,
          isTimeout: direct.evidence.outcome === "deadline",
          cacheLookup,
          requestModePreference,
          directLane: direct.evidence,
          directOnlyReason: directOnly
            ? hosted
              ? "no-render-provider"
              : "instance-mode"
            : undefined,
          scrappeyAccountHold: holdEvidence,
        };
      }
      directLane = direct.evidence;
      scrappeyResult = {
        ok: true,
        data: {
          solution: {
            response: direct.html,
            currentUrl: direct.currentUrl,
            statusCode: direct.statusCode,
          },
          timeElapsed: direct.evidence.elapsedMs,
          targetStatusReported: true,
        },
      };
      scrappeyResponse = scrappeyResult.data;
    } else if (directFirstResult?.ok && directFirstSource !== undefined) {
      requestModePreference.directFirst = {
        source: directFirstSource,
        outcome: "recovered",
        status: directFirstResult.evidence.status ?? null,
        blocked: false,
      };
      directLane = directFirstResult.evidence;
      scrappeyResult = {
        ok: true,
        data: {
          solution: {
            response: directFirstResult.html,
            currentUrl: directFirstResult.currentUrl,
            statusCode: directFirstResult.statusCode,
          },
          timeElapsed: directFirstResult.evidence.elapsedMs,
          targetStatusReported: true,
        },
      };
      scrappeyResponse = scrappeyResult.data;
    } else {
      const scraperStartedAt = performance.now();
      if (
        checkHostedRedirects &&
        (await hostedRenderRedirectBlocked(url, fetchImpl))
      ) {
        return policyBlocked();
      }
      const tryScrappey = useScrappey && !accountHoldDirect;
      // A host our resolver answers NXDOMAIN for does not exist (a retired
      // or invented domain): no scraper can load it, so no paid lane starts
      // (prod mW-EEw416SCSk-3U 2026-12-18 crdprocc.com: browser lane 407 and
      // request lane 500 at Scrappey while our own lookup said not found).
      if (tryScrappey) {
        const dnsStartedAt = performance.now();
        if ((await checkPublicHttpUrl(url)) === UNKNOWN_HOST_REFUSAL) {
          return {
            ok: false,
            error: "Target host does not exist",
            failureStage: "direct-fetch",
            isCallerError: false,
            isTimeout: false,
            cacheLookup,
            requestModePreference,
            directLane: {
              outcome: "ssrf-refused",
              refusal: UNKNOWN_HOST_REFUSAL,
              deadlineMs: this.REQUEST_MODE_DEADLINE_MS,
              elapsedMs: Math.round(performance.now() - dnsStartedAt),
            },
          };
        }
      }
      // Same budget as the direct lane after both scraper lanes failed.
      // One plain fetch per call: the early probe beside the browser lane,
      // the hedge stand-in and the fallback after both lanes failed all
      // read the same answer instead of fetching the page again.
      let directStandInRun: Promise<DirectLaneResult> | undefined;
      // The lanes run side by side, so a refusal has to end all of them. When
      // our own fetch finds that the page leads somewhere restricted, the
      // running scraper calls are aborted, none starts after it and no second
      // vendor gets the address. When a scraper lane settles the call, our
      // own fetch stops asking the site.
      const ownFetchCancel = new AbortController();
      const refused = new AbortController();
      const targetRefused =
        Promise.withResolvers<ReturnType<typeof policyBlocked>>();
      const vendorFetch: typeof globalThis.fetch = Object.assign(
        (input: string | URL | Request, init?: RequestInit) =>
          refused.signal.aborted
            ? Promise.reject(
                new DOMException("Target refused by policy", "AbortError"),
              )
            : fetchImpl(input, {
                ...init,
                signal: init?.signal
                  ? combineAbortSignals([init.signal, refused.signal])
                  : refused.signal,
              }),
        { preconnect: fetchImpl.preconnect },
      );
      const directStandIn = (): Promise<DirectLaneResult> => {
        directStandInRun ??= (async (): Promise<DirectLaneResult> => {
          const budgetMs = Math.min(
            this.REQUEST_MODE_DEADLINE_MS,
            Math.round(this.TIMEOUT - (performance.now() - scraperStartedAt)),
          );
          return budgetMs > 0
            ? fetchDirect(url, fetchImpl, budgetMs, ownFetchCancel.signal)
            : {
                ok: false,
                evidence: {
                  outcome: "no-budget",
                  deadlineMs: budgetMs,
                  elapsedMs: 0,
                },
              };
        })().then((own) => {
          if (targetRefusedByPolicy(own.evidence)) {
            refused.abort();
            targetRefused.resolve(policyBlocked());
          }
          return own;
        });
        return directStandInRun;
      };
      scrappeyResult = tryScrappey
        ? await Promise.race([
            targetRefused.promise,
            fetchFromScrappey(
              this,
              url,
              vendorFetch,
              false,
              preferRequest,
              directStandIn,
            ),
          ])
        : {
            ok: false,
            error: "Primary render provider unavailable",
            failureStage: "proxy-status",
            upstreamStatus: holdEvidence?.status,
          };
      // Any other answer may still need our own fetch below as its fallback.
      if (scrappeyResult.ok || scrappeyResult.blockedByPolicy) {
        ownFetchCancel.abort();
      }
      if (!scrappeyResult.ok && scrappeyResult.blockedByPolicy) {
        return { ...scrappeyResult, cacheLookup, requestModePreference };
      }
      [firstAttempt, secondAttempt] = scrappeyResult.scraperAttempts ?? [];
      if (
        preference !== undefined &&
        (!preferRequest ||
          (!firstAttempt?.ok &&
            !firstAttempt?.cancelledByHedge &&
            !isReusableRequestOutcome(firstAttempt, "root-origin"))) &&
        (await this.memory.requestModeUrls.until(urlKey, Date.now())) ===
          preference
      ) {
        await this.memory.requestModeUrls.forget(urlKey);
        requestModePreference.retiredBy = preferRequest
          ? "preferred-request-failed"
          : "expired";
      }

      if (!scrappeyResult.ok) {
        const accountRefusal = isSupplierAccountRefusal(scrappeyResult);
        if (accountRefusal) {
          this.scrappeyAccountHold = {
            until: Date.now() + this.SCRAPPEY_ACCOUNT_HOLD_MS,
            upstreamStatus: accountRefusal.upstreamStatus,
          };
        }
        // Reuse the lane that answered for this exact input. A verified 404
        // after a redirect can qualify after a browser timeout or missing
        // status. Cross-origin redirects qualify only from a queryless root.
        // The next request still follows redirects live from the original URL.
        const requestStatus = secondAttempt?.targetStatusCode;
        const browserDeadline = isBrowserTransportDeadline(firstAttempt);
        const browserMissingStatus =
          isBrowserMissingTargetStatusFailure(firstAttempt);
        if (
          isReusableRequestOutcome(
            secondAttempt,
            browserMissingStatus
              ? "root-origin"
              : browserDeadline
                ? "same-origin"
                : "none",
          ) &&
          (browserDeadline ||
            (requestStatus === 204 &&
              isBrowserCode0021Failure(firstAttempt) &&
              firstAttempt?.targetStatusCode === 204) ||
            ((requestStatus === 401 ||
              requestStatus === 403 ||
              requestStatus === 404) &&
              (isBrowserProxyAuthenticationFailure(firstAttempt) ||
                browserMissingStatus ||
                (isBrowserCode0021Failure(firstAttempt) &&
                  firstAttempt?.targetStatusCode === undefined))))
        ) {
          await this.memory.rememberRequestMode(urlKey);
          requestModePreference.saved = true;
        }
        // Our own fetch already runs: let it say what the page is before the
        // address goes to a second vendor. It answers an ordinary page itself.
        if (
          useScrapingBee &&
          scrappeyResult.directStandIn === undefined &&
          directStandInRun !== undefined &&
          secondaryProviderEligible(scrappeyResult)
        ) {
          const own = await settledWithin(
            directStandInRun,
            this.OWN_FETCH_VERDICT_MS,
          );
          if (targetRefusedByPolicy(own?.evidence)) {
            return policyBlocked();
          }
          if (own && (own.ok || robotsForbidsRead(own.evidence))) {
            scrappeyResult = { ...scrappeyResult, directStandIn: own };
          }
        }
        if (
          !scrappeyResult.ok &&
          useScrapingBee &&
          scrappeyResult.directStandIn?.ok !== true &&
          !robotsForbidsRead(scrappeyResult.directStandIn?.evidence) &&
          secondaryProviderEligible(scrappeyResult)
        ) {
          const alternate = await Promise.race([
            targetRefused.promise,
            fetchAlternatePage(
              url,
              vendorFetch,
              Math.round(this.TIMEOUT - (performance.now() - scraperStartedAt)),
            ),
          ]);
          if (alternate && !alternate.ok) {
            return alternate;
          }
          if (alternate?.ok) {
            const { scraperAttempts, laneMemory } = scrappeyResult;
            scrappeyResult = { ...alternate, scraperAttempts, laneMemory };
          }
        }
      } else {
        this.scrappeyAccountHold = null;
      }

      if (scrappeyResult.ok) {
        if (directFirstSource === "challenge-wall") {
          await this.memory.challengeWallUrls.forget(urlKey);
        }
        scrappeyResponse = scrappeyResult.data;
      } else {
        const { directStandIn: standIn, ...scraped } = scrappeyResult;
        if (targetRefusedByPolicy(standIn?.evidence)) {
          return policyBlocked();
        }
        const standInAnswered =
          standIn !== undefined &&
          (standIn.ok ||
            standIn.evidence.outcome === "unsupported-content-type" ||
            robotsForbidsRead(standIn.evidence));
        if (
          scraped.blockedByPolicy ||
          (tryScrappey &&
            !standInAnswered &&
            !directLaneEligible(this, url, scraped))
        ) {
          ownFetchCancel.abort();
          return { ...scraped, cacheLookup, requestModePreference };
        }
        // The direct lane gets what is left of the scraper budget, capped
        // like the request lane, so the tool still answers in time. A
        // stand-in that already ran during the hedge is that lane's answer.
        const direct: DirectLaneResult = standIn ?? (await directStandIn());
        if (targetRefusedByPolicy(direct.evidence)) {
          return policyBlocked();
        }
        if (!direct.ok) {
          return {
            ...scraped,
            cacheLookup,
            requestModePreference,
            directLane: direct.evidence,
            // Same download guidance as the direct-first lane.
            ...(direct.evidence.outcome === "unsupported-content-type" && {
              directOnlyReason: "unsupported-content-type" as const,
            }),
          };
        }
        directLane = direct.evidence;
        await this.memory.learnDirectFirstHost(url);
        scrappeyResponse = {
          solution: {
            response: direct.html,
            currentUrl: direct.currentUrl,
            statusCode: direct.statusCode,
          },
          timeElapsed: direct.evidence.elapsedMs,
          targetStatusReported: true,
        };
      }
    }

    const conversionStartedAt = performance.now();
    // Plain text, Markdown, JSON, and CSS are already text. HTML conversion
    // strips markup-like literals, escapes Markdown syntax, and can time out on
    // large source files.
    const markdownResult = skipsHtmlConversion(directLane?.contentType)
      ? null
      : await convertHtmlInWorker(
          scrappeyResponse.solution.response,
          scrappeyResponse.solution.currentUrl,
        );
    const htmlConversionMs = Math.round(
      performance.now() - conversionStartedAt,
    );
    if (markdownResult && !markdownResult.ok) {
      return {
        ok: false,
        error: markdownResult.error,
        cacheLookup,
        requestModePreference,
        scraperAttempts: scrappeyResult.scraperAttempts,
        laneMemory: scrappeyResult.laneMemory,
        directLane,
        htmlConversionDetail: {
          status: markdownResult.conversionStatus,
          elapsedMs: htmlConversionMs,
          inputChars: scrappeyResponse.solution.response.length,
          workerEvidence: markdownResult.workerEvidence,
        },
      };
    }

    const content = markdownResult?.data ?? scrappeyResponse.solution.response;

    const browserAttempt = firstAttempt;
    const requestAttempt = secondAttempt;
    // Reuse a verified exact-URL page when the request lane beat a quiet
    // browser or recovered a failed browser run.
    if (
      browserAttempt?.mode === "browser" &&
      (browserAttempt.cancelledByHedge === true ||
        isBrowserTransportDeadline(browserAttempt) ||
        isBrowserMissingTargetStatusFailure(browserAttempt) ||
        isBrowserProxyAuthenticationFailure(browserAttempt) ||
        (browserAttempt.failureStage === "proxy-result" &&
          browserAttempt.upstreamStatus === 200 &&
          browserAttempt.proxyErrorCode === "CODE-0002" &&
          browserAttempt.solutionVerified === false &&
          browserAttempt.invalidTargetStatusShape === "missing") ||
        (browserAttempt.failureStage === "proxy-status" &&
          browserAttempt.upstreamStatus === 500 &&
          browserAttempt.proxyErrorCode === "CODE-0019") ||
        isBrowserCode0021Failure(browserAttempt)) &&
      requestAttempt?.mode === "request" &&
      // This preference launches the default pool, which did not prove a page
      // when only the premium pool succeeded.
      requestAttempt.providerStepEvidence?.premiumProxy !== true &&
      requestAttempt.solutionVerified === true &&
      // Any verified 2xx page: prod 2026-12-07 a publisher answered 203
      // (Non-Authoritative Information) and the host was never remembered.
      scrappeyResponse.solution.statusCode >= 200 &&
      scrappeyResponse.solution.statusCode < 300 &&
      requestAttempt.targetUrlEvidence?.reportedRelation === "same-url" &&
      content.trim().length > 0
    ) {
      await this.memory.rememberRequestMode(urlKey);
      requestModePreference.saved = true;
      // The browser lane cannot report this host's status (a JSON or text
      // endpoint) or stayed quiet: its other URLs start both lanes at once.
      // Prod 12-19 11:00Z (27 request-mode recoveries vs a 5.5/h mean): one
      // run polled ntfy.envs.net with a new ?since= each time, so the
      // per-URL preference never matched and every poll waited for the
      // browser lane to fail first. A browser-first host can hit the same
      // deadline before starting its sequential request fallback
      // (prod f3lwIC6ILHzhInFS).
      if (
        browserAttempt.cancelledByHedge === true ||
        requestAttempt.hedgeStartedAtMs !== undefined ||
        isBrowserTransportDeadline(browserAttempt) ||
        isBrowserMissingTargetStatusFailure(browserAttempt)
      ) {
        await this.memory.rememberQuietBrowserHost(url);
      }
    }

    if (
      scrappeyResponse.solution.statusCode === 200 &&
      scrappeyResponse.targetStatusReported
    ) {
      this.hotCache.remember(urlKey, content);
      // Cache entries represent successful content and replay as HTTP 200.
      void writeToCache(url, content);
    }

    return {
      ok: true,
      cacheLookup,
      ...(markdownResult && { htmlConversionMs }),
      requestModePreference,
      scraperAttempts: scrappeyResult.scraperAttempts,
      laneMemory: scrappeyResult.laneMemory,
      statuslessPageMode: scrappeyResult.ok
        ? scrappeyResult.statuslessPageMode
        : undefined,
      directLane,
      ...(holdEvidence && { scrappeyAccountHold: holdEvidence }),
      scrapingBeeMs: scrappeyResult.ok
        ? scrappeyResult.scrapingBeeMs
        : undefined,
      data: {
        url: scrappeyResponse.solution.currentUrl,
        content,
        statusCode: scrappeyResponse.solution.statusCode,
        timeElapsed: scrappeyResponse.timeElapsed,
        timestamp: Date.now(),
      },
    };
  }

  /**
   * Fetch a page's raw HTML through Scrappey (no cache, no Markdown). For
   * callers that parse page data themselves (embedded JSON on anti-bot sites).
   */
  async fetchRawHtml(
    url: string,
    fetchImpl: typeof globalThis.fetch,
    checkHostedRedirects = false,
  ): Promise<
    FetchResult<{ html: string; statusCode: number; currentUrl: string }>
  > {
    const validateResult = validateUrl(url);
    if (!validateResult.ok) {
      return validateResult;
    }
    if (hostedFetchBlock(url)) {
      return policyBlocked();
    }
    if (
      checkHostedRedirects &&
      isHostedFetch() &&
      (await hostedRenderRedirectBlocked(url, fetchImpl))
    ) {
      return policyBlocked();
    }
    const result: FetchResult<ScrappeyResponse> =
      isHostedFetch() &&
      agentEnv.SCRAPPEY_API_KEY &&
      !this.activeScrappeyAccountHold()
        ? await fetchFromScrappey(this, url, fetchImpl, true)
        : { ok: false, error: "Primary render provider unavailable" };
    const accountRefusal = !result.ok && isSupplierAccountRefusal(result);
    if (accountRefusal) {
      this.scrappeyAccountHold = {
        until: Date.now() + this.SCRAPPEY_ACCOUNT_HOLD_MS,
        upstreamStatus: accountRefusal.upstreamStatus,
      };
    }
    const alternate =
      isHostedFetch() && !result.ok && secondaryProviderEligible(result)
        ? await fetchAlternatePage(url, fetchImpl)
        : undefined;
    const selected = alternate
      ? {
          ...alternate,
          scraperAttempts: result.scraperAttempts,
          laneMemory: result.laneMemory,
        }
      : result;
    if (!selected.ok) {
      return selected;
    }
    return {
      ok: true,
      scraperAttempts: selected.scraperAttempts,
      laneMemory: selected.laneMemory,
      statuslessPageMode: selected.statuslessPageMode,
      scrapingBeeMs: selected.scrapingBeeMs,
      data: {
        html: selected.data.solution.response,
        statusCode: selected.data.solution.statusCode,
        currentUrl: selected.data.solution.currentUrl,
      },
    };
  }
}
