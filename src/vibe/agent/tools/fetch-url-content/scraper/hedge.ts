/** Browser first, with the request lane and our own fetch beside a quiet one. */

import "server-only";

import { directPageHasContent } from "../direct-early";
import { type DirectLaneResult, targetRefusedByPolicy } from "../direct-fetch";
import { timedScrappeyAttempt } from "./attempt";
import { isUnsolvedRequestChallenge, premiumAnswered } from "./attempt-outcome";
import type { FetchUrlService } from "./service";
import {
  policyBlocked,
  robotsForbidsRead,
  shouldRetryScrapeMode,
} from "./site-answer";
import { directStandInEligible } from "./stand-in";
import {
  type FetchResult,
  type KeptStatuslessPage,
  type ScrapeAttempt,
  type ScrappeyResponse,
  TERMINAL_VERIFIED_TARGET_STATUSES,
} from "./types";

/** A lane that never wins the race: it ends with the race, nothing waits on it. */
function neverSettles<T>(): Promise<T> {
  return new Promise<T>((): void => {
    // Intentionally never resolves.
  });
}

/** What a browser win over a failed request lane teaches for later
 * fetches. Every hedge path that ends on the browser lane records it. */
async function rememberBrowserWin(
  service: FetchUrlService,
  url: string,
  urlKey: string,
  request: FetchResult<ScrappeyResponse>,
): Promise<void> {
  if (request.ok) {
    return;
  }
  // Only a denial from this URL establishes a reason to prefer the
  // browser. A scraper-side error can recover on the next request.
  if (
    request.solutionVerified === true &&
    request.failureStage === "target-status" &&
    request.targetUrlEvidence?.reportedRelation === "same-url" &&
    (request.targetStatusCode === 401 || request.targetStatusCode === 403)
  ) {
    await service.memory.rememberBrowserOnlyUrl(urlKey);
  }
  // The supplier says request mode cannot pass this site's anti-bot
  // challenge: the host's other pages skip the request call.
  if (
    request.solutionVerified !== true &&
    request.supplierError?.reportsUnsolvedChallenge === true
  ) {
    await service.memory.rememberBrowserHost(url);
  }
}

/**
 * Browser first; when it stays quiet past BROWSER_QUIET_HEDGE_MS, request
 * mode starts beside it and the first successful lane wins (the other is
 * cancelled). Without a hedge this is the plain browser-then-request
 * fallback. Attempts are reported browser first, request second.
 */
export async function hedgedScrappeyAttempts(
  service: FetchUrlService,
  url: string,
  urlKey: string,
  fetchImpl: typeof globalThis.fetch,
  allowTargetErrorHtml: boolean,
  quietBrowserHost: boolean,
  kept: KeptStatuslessPage,
  directStandIn?: () => Promise<DirectLaneResult>,
): Promise<FetchResult<ScrappeyResponse>> {
  const browserAttempts: ScrapeAttempt[] = [];
  const requestAttempts: ScrapeAttempt[] = [];
  const ordered = (): ScrapeAttempt[] => [
    ...browserAttempts,
    ...requestAttempts,
  ];
  const browserCancel = new AbortController();
  const requestCancel = new AbortController();
  const premiumCancel = new AbortController();
  const startedAt = performance.now();
  const browserRun = timedScrappeyAttempt(
    service,
    url,
    "browser",
    fetchImpl,
    allowTargetErrorHtml,
    browserAttempts,
    kept,
    browserCancel.signal,
  );
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  const quiet = new Promise<"quiet">((resolve) => {
    quietTimer = setTimeout(
      () => resolve("quiet"),
      quietBrowserHost ? 0 : service.BROWSER_QUIET_HEDGE_MS,
    );
  });
  // Our own plain fetch starts with the browser. Ordinary pages answer it in
  // well under a second, while the browser lane needs 10 to 30 s on a first
  // visit (prod 01WZYSiY_a6BbeGc / aBqiM7oj: every ordinary page of a host
  // not yet learned direct-first waited for the scraper). Only a page with
  // real text counts; a refusal, a challenge or an empty script shell leaves
  // the scraper lanes in charge exactly as before.
  const earlyDirect =
    directStandIn !== undefined &&
    service.EARLY_DIRECT_PROBE &&
    service.memory.recentHostRefusal(url) === undefined
      ? directStandIn()
      : undefined;
  const challengeSeen = { current: false };
  void earlyDirect?.then((standIn) => {
    challengeSeen.current =
      !standIn.ok && standIn.evidence.challengeMarker !== undefined;
    return standIn;
  });
  const directWin: Promise<{ lane: "direct"; standIn: DirectLaneResult }> =
    earlyDirect === undefined
      ? neverSettles()
      : earlyDirect.then((standIn) =>
          standIn.ok && directPageHasContent(standIn)
            ? { lane: "direct" as const, standIn }
            : neverSettles(),
        );
  // A verified robots refusal can arrive before either vendor answers or
  // while a fallback is running. It settles the target policy for all lanes.
  const robotsWin: Promise<{ lane: "robots"; standIn: DirectLaneResult }> =
    earlyDirect === undefined
      ? neverSettles()
      : earlyDirect.then((standIn) =>
          robotsForbidsRead(standIn.evidence)
            ? { lane: "robots" as const, standIn }
            : neverSettles(),
        );
  const robotsWon = (
    standIn: DirectLaneResult,
    priorFailure?: Extract<FetchResult<ScrappeyResponse>, { ok: false }>,
  ): FetchResult<ScrappeyResponse> => {
    browserCancel.abort();
    requestCancel.abort();
    premiumCancel.abort();
    return {
      ...(priorFailure ?? {
        ok: false,
        error: "Direct fetch could not read the page",
        failureStage: "direct-fetch",
      }),
      scraperAttempts: ordered(),
      directStandIn: standIn,
    };
  };
  const directWon = async (
    standIn: DirectLaneResult,
  ): Promise<FetchResult<ScrappeyResponse>> => {
    browserCancel.abort();
    const browser = await browserRun;
    return browser.ok
      ? { ...browser, scraperAttempts: ordered() }
      : { ...browser, scraperAttempts: ordered(), directStandIn: standIn };
  };
  const early = await Promise.race([browserRun, quiet, directWin, robotsWin]);
  clearTimeout(quietTimer);
  if (typeof early === "object" && "lane" in early) {
    return early.lane === "robots"
      ? robotsWon(early.standIn)
      : directWon(early.standIn);
  }
  if (early !== "quiet") {
    if (early.ok || !shouldRetryScrapeMode(early)) {
      return { ...early, scraperAttempts: ordered() };
    }
    const fallback = await Promise.race([
      timedScrappeyAttempt(
        service,
        url,
        "request",
        fetchImpl,
        allowTargetErrorHtml,
        requestAttempts,
        kept,
        requestCancel.signal,
      ),
      robotsWin,
    ]);
    return "lane" in fallback
      ? robotsWon(fallback.standIn, early)
      : { ...fallback, scraperAttempts: ordered() };
  }

  // Our own fetch already met the site's anti-bot challenge: the default
  // request pool cannot pass one, so the hedge starts with the premium pool
  // at once instead of after that certain refusal (prod 01WZYSiY_a6BbeGc
  // 2026-12-27: 7.7 s and a second failed call before each recovery).
  const challenged = challengeSeen.current;
  const hedgeStartedAtMs = Math.round(performance.now() - startedAt);
  const requestRun = timedScrappeyAttempt(
    service,
    url,
    "request",
    fetchImpl,
    allowTargetErrorHtml,
    requestAttempts,
    kept,
    requestCancel.signal,
    hedgeStartedAtMs,
    challenged,
  );
  const first = await Promise.race([
    browserRun.then((result) => ({ lane: "browser" as const, result })),
    requestRun.then((result) => ({ lane: "request" as const, result })),
    directWin,
    robotsWin,
  ]);
  if (first.lane === "robots") {
    return robotsWon(first.standIn);
  }
  if (first.lane === "direct") {
    requestCancel.abort();
    return directWon(first.standIn);
  }
  if (
    first.result.ok ||
    first.result.blockedByPolicy ||
    (!first.result.ok &&
      first.result.solutionVerified === true &&
      first.result.failureStage === "target-status" &&
      first.result.targetStatusCode !== undefined &&
      TERMINAL_VERIFIED_TARGET_STATUSES.has(first.result.targetStatusCode))
  ) {
    (first.lane === "browser" ? requestCancel : browserCancel).abort();
    if (challenged && first.lane === "browser" && first.result.ok) {
      await service.memory.rememberBrowserHost(url);
    }
    return { ...first.result, scraperAttempts: ordered() };
  }
  // The supplier says the default pool could not pass the site's anti-bot
  // challenge in request mode. Its premium pool can, in about 2 s (prod
  // 01WZYSiY_a6BbeGc 2026-12-19 09:38 www.patreon.com: request lane
  // CODE-0004, browser lane silent to its 50 s deadline, our own fetch got
  // a 403; the same request with premiumProxy answered the verified page).
  // It races the browser lane; whichever answers first wins. Cost: a
  // request-mode call bills 0.1 Scrappey balance with or without the
  // premium pool (balance delta of 4 live calls 2026-12-19: 0.4), a
  // browser call 1.0, failed calls nothing; the fixed fetch price
  // (FEATURE_COSTS.FETCH_URL_CONTENT) is set from the browser price.
  const premiumRun =
    !challenged &&
    first.lane === "request" &&
    isUnsolvedRequestChallenge(first.result)
      ? timedScrappeyAttempt(
          service,
          url,
          "request",
          fetchImpl,
          allowTargetErrorHtml,
          requestAttempts,
          kept,
          premiumCancel.signal,
          Math.round(performance.now() - startedAt),
          true,
        )
      : undefined;
  if (premiumRun) {
    const next = await Promise.race([
      browserRun.then(() => "browser" as const),
      premiumRun.then(() => "premium" as const),
      robotsWin,
    ]);
    if (typeof next === "object") {
      return robotsWon(next.standIn, first.result);
    }
    const premium = next === "premium" ? await premiumRun : undefined;
    if (premium && premiumAnswered(premium)) {
      browserCancel.abort();
      return { ...premium, scraperAttempts: ordered() };
    }
    if (next === "browser") {
      const browser = await browserRun;
      if (browser.ok || browser.blockedByPolicy) {
        premiumCancel.abort();
        // Same lane memory as the plain hedge below: without it every
        // later page of this host paid the request and premium calls
        // again (and logged both refusals) before the browser answered.
        if (browser.ok) {
          await rememberBrowserWin(service, url, urlKey, first.result);
        }
        return { ...browser, scraperAttempts: ordered() };
      }
      const late = await Promise.race([premiumRun, robotsWin]);
      if ("lane" in late) {
        return robotsWon(late.standIn, first.result);
      }
      if (premiumAnswered(late)) {
        return { ...late, scraperAttempts: ordered() };
      }
    }
  }
  // The request lane failed at the supplier while the browser still runs.
  // Our own plain fetch reads the same unrendered page the request lane
  // would have, so it stands in for it now instead of after the browser
  // deadline (prod cWfOefSy / yM6fG744 2026-12-18 12:45: request lane
  // CODE-0004 at 10 s, browser quiet until its 50 s deadline, then our own
  // fetch answered 200 in 577 ms). A challenge page or refusal from the
  // site fails the stand-in and the browser keeps its chance.
  const directRun =
    first.lane === "request" &&
    directStandIn !== undefined &&
    directStandInEligible(service, url, first.result)
      ? directStandIn()
      : undefined;
  if (directRun) {
    const next = await Promise.race([
      browserRun.then(() => "browser" as const),
      directRun.then(() => "direct" as const),
    ]);
    if (next === "direct") {
      const standIn = await directRun;
      // A file the page reader cannot open is the site's answer too
      // (prod b-eDW_6IS9ASqxXX 14:17: browser quiet to 50 s, our fetch
      // saw the binary file in 958 ms).
      // A retrieved robots.txt disallow settles it as well: our lane will
      // not read the page, so the caller gets the failure now (prod
      // yM6fG744NllD3z5M 2026-12-18 20:43: request lane deadline at 37 s,
      // our lane read the disallow in 502 ms, the browser lane then held
      // the caller to its 50 s deadline).
      if (
        standIn.ok ||
        targetRefusedByPolicy(standIn.evidence) ||
        standIn.evidence.outcome === "unsupported-content-type" ||
        robotsForbidsRead(standIn.evidence)
      ) {
        browserCancel.abort();
        return {
          ...first.result,
          scraperAttempts: ordered(),
          directStandIn: standIn,
        };
      }
    }
  }
  const other = await Promise.race([
    first.lane === "browser" ? requestRun : browserRun,
    robotsWin,
  ]);
  if ("lane" in other) {
    return robotsWon(other.standIn, first.result);
  }
  const [browser, request] =
    first.lane === "browser" ? [first.result, other] : [other, first.result];
  if (browser.blockedByPolicy || request.blockedByPolicy) {
    return policyBlocked();
  }
  if (browser.ok) {
    await rememberBrowserWin(service, url, urlKey, request);
    return { ...browser, scraperAttempts: ordered() };
  }
  if (request.ok) {
    return { ...request, scraperAttempts: ordered() };
  }
  // Same final result as the sequential fallback: a browser failure that
  // the other mode cannot recover stays the reported one.
  const final = shouldRetryScrapeMode(browser) ? request : browser;
  return {
    ...final,
    scraperAttempts: ordered(),
    ...(directRun && { directStandIn: await directRun }),
  };
}
