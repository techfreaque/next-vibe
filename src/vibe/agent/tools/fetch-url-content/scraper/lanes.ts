/** Which lane runs first, and what follows when it fails. */

import "server-only";

import { type DirectLaneResult, targetRefusedByPolicy } from "../direct-fetch";
import { timedScrappeyAttempt } from "./attempt";
import { hedgedScrappeyAttempts } from "./hedge";
import { cacheKey } from "./page-cache";
import type { FetchUrlService } from "./service";
import {
  keepStatuslessPage,
  shouldRetryScrapeMode,
  siteAnswerFailure,
  siteAnswerIsFinal,
} from "./site-answer";
import { directStandInEligible } from "./stand-in";
import {
  type FetchLaneMemory,
  type FetchResult,
  type KeptStatuslessPage,
  type ScrapeAttempt,
  type ScrapeMode,
  type ScrappeyResponse,
  TERMINAL_VERIFIED_TARGET_STATUSES,
} from "./types";

/**
 * One scraper attempt with our own fetch racing it. When the scraper lane
 * stays quiet past BROWSER_QUIET_HEDGE_MS the direct lane starts beside it;
 * if that answers (page, unsupported file, robots.txt disallow, policy
 * block) the scraper lane is cancelled as a hedge loser, not a failure
 * (prod yM6fG744NllD3z5M 2026-12-24: request lane silent to its 25 s
 * deadline, our own fetch had the page in 667 ms but only ran after it).
 * A direct lane that does not answer leaves the scraper lane running.
 */
async function attemptBesideStandIn(
  service: FetchUrlService,
  url: string,
  mode: ScrapeMode,
  fetchImpl: typeof globalThis.fetch,
  allowTargetErrorHtml: boolean,
  attempts: ScrapeAttempt[],
  kept: KeptStatuslessPage,
  directStandIn: (() => Promise<DirectLaneResult>) | undefined,
  standInAllowed: () => boolean,
  premiumProxy = false,
): Promise<{
  result: FetchResult<ScrappeyResponse>;
  standIn?: DirectLaneResult;
}> {
  if (directStandIn === undefined) {
    return {
      result: await timedScrappeyAttempt(
        service,
        url,
        mode,
        fetchImpl,
        allowTargetErrorHtml,
        attempts,
        kept,
        undefined,
        undefined,
        premiumProxy,
      ),
    };
  }
  const cancel = new AbortController();
  const run = timedScrappeyAttempt(
    service,
    url,
    mode,
    fetchImpl,
    allowTargetErrorHtml,
    attempts,
    kept,
    cancel.signal,
    undefined,
    premiumProxy,
  );
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  const quiet = new Promise<"quiet">((resolve) => {
    quietTimer = setTimeout(
      () => resolve("quiet"),
      service.BROWSER_QUIET_HEDGE_MS,
    );
  });
  const early = await Promise.race([run, quiet]);
  clearTimeout(quietTimer);
  if (early !== "quiet") {
    return { result: early };
  }
  if (!standInAllowed()) {
    return { result: await run };
  }
  const direct = directStandIn();
  const next = await Promise.race([
    run.then(() => "scraper" as const),
    direct.then(() => "direct" as const),
  ]);
  if (next === "direct") {
    const standIn = await direct;
    if (standIn.ok || targetRefusedByPolicy(standIn.evidence)) {
      cancel.abort();
      return { result: await run, standIn };
    }
    if (siteAnswerIsFinal(standIn.evidence)) {
      cancel.abort();
      // The cancelled call still has to add its attempt to the list.
      await run;
      return { result: siteAnswerFailure(standIn.evidence), standIn };
    }
  }
  return { result: await run };
}

/** Try the other mode once when the first mode could not verify the page. */
export async function fetchFromScrappey(
  service: FetchUrlService,
  url: string,
  fetchImpl: typeof globalThis.fetch,
  allowTargetErrorHtml: boolean,
  preferRequest = false,
  directStandIn?: () => Promise<DirectLaneResult>,
): Promise<FetchResult<ScrappeyResponse>> {
  // GitHub serves raw repository files from its download origin. The
  // browser lane took 50 s to time out on a saved production sample that
  // plain request mode fetched in 4 s. Keep the browser fallback.
  const rawGithub = URL.parse(url)?.hostname === "raw.githubusercontent.com";
  const requestFirst = preferRequest || rawGithub;
  const kept: KeptStatuslessPage = {
    endsAtMs: performance.now() + service.TIMEOUT,
  };
  const urlKey = cacheKey(url);
  const browserOnlyUrl =
    !requestFirst && (await service.memory.isBrowserOnlyUrl(urlKey));
  const browserHost =
    !requestFirst &&
    !browserOnlyUrl &&
    (await service.memory.isBrowserHost(url));
  const quietBrowserHost =
    !requestFirst &&
    !browserOnlyUrl &&
    !browserHost &&
    (await service.memory.isQuietBrowserHost(url));
  const laneMemory: FetchLaneMemory = preferRequest
    ? "request-url"
    : rawGithub
      ? "raw-github"
      : browserOnlyUrl
        ? "browser-only-url"
        : browserHost
          ? "browser-host"
          : quietBrowserHost
            ? "quiet-browser-host"
            : "none";
  if (!requestFirst && !browserOnlyUrl && !browserHost) {
    return keepStatuslessPage(
      {
        ...(await hedgedScrappeyAttempts(
          service,
          url,
          urlKey,
          fetchImpl,
          allowTargetErrorHtml,
          quietBrowserHost,
          kept,
          directStandIn,
        )),
        laneMemory,
      },
      kept,
    );
  }
  const leadMode: ScrapeMode = requestFirst ? "request" : "browser";
  const otherMode: ScrapeMode = requestFirst ? "browser" : "request";
  const attempts: ScrapeAttempt[] = [];
  const leadCancel = new AbortController();
  const lead = timedScrappeyAttempt(
    service,
    url,
    leadMode,
    fetchImpl,
    allowTargetErrorHtml,
    attempts,
    kept,
    leadCancel.signal,
  );
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  const quiet = new Promise<"quiet">((resolve) => {
    quietTimer = setTimeout(
      () => resolve("quiet"),
      service.BROWSER_QUIET_HEDGE_MS,
    );
  });
  const early = await Promise.race([lead, quiet]);
  clearTimeout(quietTimer);
  if (early === "quiet") {
    return keepStatuslessPage(
      {
        ...(await besideQuietLead({
          service,
          url,
          lead,
          leadCancel,
          leadAttempts: attempts,
          leadMode,
          // A URL that refused request mode with 401/403 gets no second call.
          otherMode: browserOnlyUrl ? undefined : otherMode,
          premiumProxy: browserHost,
          fetchImpl,
          allowTargetErrorHtml,
          kept,
          directStandIn,
        })),
        laneMemory,
      },
      kept,
    );
  }
  // A page whose time is used up starts no further call.
  if (
    early.ok ||
    !shouldRetryScrapeMode(early) ||
    (kept.endsAtMs ?? 0) - performance.now() < 1
  ) {
    return keepStatuslessPage(
      { ...early, scraperAttempts: attempts, laneMemory },
      kept,
    );
  }
  const second = await attemptBesideStandIn(
    service,
    url,
    otherMode,
    fetchImpl,
    allowTargetErrorHtml,
    attempts,
    kept,
    directStandIn,
    () => directStandInEligible(service, url, early),
    browserHost,
  );
  return keepStatuslessPage(
    {
      ...second.result,
      scraperAttempts: attempts,
      laneMemory,
      ...(second.standIn &&
        !second.result.ok && { directStandIn: second.standIn }),
    },
    kept,
  );
}

/**
 * The lead lane is quiet: our own fetch starts beside it, and later the other
 * mode (see BROWSER_ALONE_MS). The first good answer wins. Waiting for the
 * lead to fail first would spend the page's time before the second call starts.
 */
async function besideQuietLead({
  service,
  url,
  lead,
  leadCancel,
  leadAttempts,
  leadMode,
  otherMode,
  premiumProxy,
  fetchImpl,
  allowTargetErrorHtml,
  kept,
  directStandIn,
}: {
  service: FetchUrlService;
  url: string;
  lead: Promise<FetchResult<ScrappeyResponse>>;
  leadCancel: AbortController;
  leadAttempts: ScrapeAttempt[];
  leadMode: ScrapeMode;
  otherMode: ScrapeMode | undefined;
  premiumProxy: boolean;
  fetchImpl: typeof globalThis.fetch;
  allowTargetErrorHtml: boolean;
  kept: KeptStatuslessPage;
  directStandIn: (() => Promise<DirectLaneResult>) | undefined;
}): Promise<FetchResult<ScrappeyResponse>> {
  const otherCancel = new AbortController();
  // Each lane owns its list: both write an attempt at the position it started.
  const otherAttempts: ScrapeAttempt[] = [];
  const direct =
    directStandIn && service.memory.recentHostRefusal(url) === undefined
      ? directStandIn()
      : undefined;
  const scraperAttempts = (): ScrapeAttempt[] => [
    ...leadAttempts,
    ...otherAttempts,
  ];

  type Settled =
    | { lane: "lead" | "other"; result: FetchResult<ScrappeyResponse> }
    | { lane: "direct"; standIn: DirectLaneResult }
    | { lane: "other-due" };
  const running = new Map<Settled["lane"], Promise<Settled>>();
  running.set(
    "lead",
    lead.then((result) => ({ lane: "lead" as const, result })),
  );
  if (direct) {
    running.set(
      "direct",
      direct.then((standIn) => ({ lane: "direct" as const, standIn })),
    );
  }
  let other: Promise<FetchResult<ScrappeyResponse>> | undefined;
  let dueTimer: ReturnType<typeof setTimeout> | undefined;
  if (otherMode) {
    const aloneMs =
      leadMode === "browser"
        ? service.BROWSER_ALONE_MS
        : service.REQUEST_ALONE_MS;
    running.set(
      "other-due",
      new Promise<Settled>((resolve) => {
        dueTimer = setTimeout(
          () => resolve({ lane: "other-due" }),
          Math.max(0, aloneMs - service.BROWSER_QUIET_HEDGE_MS),
        );
      }),
    );
  }
  const startOther = (mode: ScrapeMode): void => {
    clearTimeout(dueTimer);
    running.delete("other-due");
    // A page whose time is used up starts no further call.
    if (other || (kept.endsAtMs ?? 0) - performance.now() < 1) {
      return;
    }
    other = timedScrappeyAttempt(
      service,
      url,
      mode,
      fetchImpl,
      allowTargetErrorHtml,
      otherAttempts,
      kept,
      otherCancel.signal,
      undefined,
      // The premium pool is a request-mode pool (see hedgedScrappeyAttempts).
      mode === "request" && premiumProxy,
    );
    running.set(
      "other",
      other.then((result) => ({ lane: "other" as const, result })),
    );
  };
  // A cancelled call still has to add its attempt to the list.
  const stopLanes = async (): Promise<void> => {
    clearTimeout(dueTimer);
    leadCancel.abort();
    otherCancel.abort();
    await Promise.all([lead, other]);
  };

  const failed = new Map<ScrapeMode, FetchResult<ScrappeyResponse>>();
  let standInFailed: DirectLaneResult | undefined;
  while (running.has("lead") || running.has("other")) {
    const settled = await Promise.race(running.values());
    running.delete(settled.lane);
    if (settled.lane === "other-due") {
      if (otherMode) {
        startOther(otherMode);
      }
      continue;
    }
    if (settled.lane === "direct") {
      const { standIn } = settled;
      if (standIn.ok || targetRefusedByPolicy(standIn.evidence)) {
        await stopLanes();
        const cut = await lead;
        return cut.ok
          ? { ...cut, scraperAttempts: scraperAttempts() }
          : {
              ...cut,
              scraperAttempts: scraperAttempts(),
              directStandIn: standIn,
            };
      }
      if (siteAnswerIsFinal(standIn.evidence)) {
        await stopLanes();
        return {
          ...siteAnswerFailure(standIn.evidence),
          scraperAttempts: scraperAttempts(),
          directStandIn: standIn,
        };
      }
      standInFailed = standIn;
      continue;
    }
    const { result } = settled;
    if (
      result.ok ||
      result.blockedByPolicy ||
      (result.solutionVerified === true &&
        result.failureStage === "target-status" &&
        result.targetStatusCode !== undefined &&
        TERMINAL_VERIFIED_TARGET_STATUSES.has(result.targetStatusCode))
    ) {
      await stopLanes();
      return { ...result, scraperAttempts: scraperAttempts() };
    }
    const mode = settled.lane === "lead" ? leadMode : otherMode;
    if (mode) {
      failed.set(mode, result);
    }
    if (settled.lane === "lead") {
      if (otherMode && shouldRetryScrapeMode(result)) {
        startOther(otherMode);
      } else {
        clearTimeout(dueTimer);
        running.delete("other-due");
      }
    }
  }
  clearTimeout(dueTimer);
  const browser = failed.get("browser");
  const request = failed.get("request");
  // The browser failure stays the reported one when the other mode cannot
  // recover it, as in the browser-first hedge.
  const final =
    browser && request
      ? shouldRetryScrapeMode(browser)
        ? request
        : browser
      : await lead;
  return {
    ...final,
    scraperAttempts: scraperAttempts(),
    ...(standInFailed && { directStandIn: standInFailed }),
  };
}
