/** Which lane runs first, and what follows when it fails. */

import "server-only";

import type { DirectLaneResult } from "../direct-fetch";
import { raceLanes } from "./hedge";
import { cacheKey } from "./page-cache";
import type { FetchUrlService } from "./service";
import { keepStatuslessPage } from "./site-answer";
import type {
  FetchLaneMemory,
  FetchResult,
  KeptStatuslessPage,
  ScrapeMode,
  ScrappeyResponse,
} from "./types";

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
  const context = {
    service,
    url,
    urlKey,
    fetchImpl,
    allowTargetErrorHtml,
    kept,
    directStandIn,
  };
  const noRecentRefusal = (): boolean =>
    service.memory.recentHostRefusal(url) === undefined;
  const leadMode: ScrapeMode = requestFirst ? "request" : "browser";
  const result = await raceLanes(
    context,
    !requestFirst && !browserOnlyUrl && !browserHost
      ? {
          // No remembered order: the browser leads, the request lane joins a
          // quiet one and our own fetch runs from the start.
          lead: "browser",
          other: {
            mode: "request",
            besideAfterMs: quietBrowserHost
              ? 0
              : service.BROWSER_QUIET_HEDGE_MS,
            premium: false,
          },
          own: "probe",
          ownAllowed: (): boolean =>
            service.EARLY_DIRECT_PROBE && noRecentRefusal(),
        }
      : {
          lead: leadMode,
          other: {
            mode: requestFirst ? "browser" : "request",
            // A URL that refused request mode with 401/403 gets the second
            // call only after the browser failed, never beside it.
            besideAfterMs: browserOnlyUrl
              ? null
              : requestFirst
                ? service.REQUEST_ALONE_MS
                : service.BROWSER_ALONE_MS,
            // The premium pool is a request-mode pool.
            premium: browserHost,
          },
          own: "when-quiet",
          ownAllowed: noRecentRefusal,
        },
  );
  return keepStatuslessPage({ ...result, laneMemory }, kept);
}
