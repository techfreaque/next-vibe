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
import type {
  FetchLaneMemory,
  FetchResult,
  KeptStatuslessPage,
  ScrapeAttempt,
  ScrapeMode,
  ScrappeyResponse,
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
  const attempts: ScrapeAttempt[] = [];
  const kept: KeptStatuslessPage = {};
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
  const firstRace = await attemptBesideStandIn(
    service,
    url,
    requestFirst ? "request" : "browser",
    fetchImpl,
    allowTargetErrorHtml,
    attempts,
    kept,
    directStandIn,
    () => service.memory.recentHostRefusal(url) === undefined,
  );
  const first = firstRace.result;
  if (firstRace.standIn && !first.ok) {
    return keepStatuslessPage(
      {
        ...first,
        scraperAttempts: attempts,
        laneMemory,
        directStandIn: firstRace.standIn,
      },
      kept,
    );
  }
  if (first.ok || !shouldRetryScrapeMode(first)) {
    return keepStatuslessPage(
      { ...first, scraperAttempts: attempts, laneMemory },
      kept,
    );
  }
  const secondRace = await attemptBesideStandIn(
    service,
    url,
    requestFirst ? "browser" : "request",
    fetchImpl,
    allowTargetErrorHtml,
    attempts,
    kept,
    directStandIn,
    () => directStandInEligible(service, url, first),
    browserHost,
  );
  return keepStatuslessPage(
    {
      ...secondRace.result,
      scraperAttempts: attempts,
      laneMemory,
      ...(secondRace.standIn &&
        !secondRace.result.ok && { directStandIn: secondRace.standIn }),
    },
    kept,
  );
}
