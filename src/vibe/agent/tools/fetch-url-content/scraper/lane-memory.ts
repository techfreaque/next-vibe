/** Which lane worked for a host or an address, remembered across nodes and deploys. */

import "server-only";

import { coreEnv } from "next-vibe/core/env";

import {
  createSharedExpiryStore,
  realtimeRedisKv,
  type SharedExpiryStore,
} from "../../../../realtime/shared-expiry-store";
import {
  DIRECT_FIRST_LEARNED_KEY_PREFIX,
  DIRECT_FIRST_LEARNED_MS,
  DIRECT_FIRST_SEED_HOSTS,
  type DirectFirstEvidence,
} from "../direct-first";
import { isOwnPublicPage } from "../own-instance-url";
import { cacheKey } from "./page-cache";

/** Shared expiry keys of the scraper lane memory (hashed URLs, hostnames). */
const FETCH_LANE_MEMORY_KEY_PREFIX = "fetch-url:lane:";

function laneMemoryStore(kind: string): SharedExpiryStore {
  return createSharedExpiryStore(
    `${FETCH_LANE_MEMORY_KEY_PREFIX}${kind}:`,
    realtimeRedisKv,
  );
}

export class LaneMemory {
  /**
   * Hosts where the request lane just beat a quiet browser. Their other pages
   * start both lanes at once: prod 2026-12-07 (kHcXkg) one turn fetched four
   * pages of one site and each waited the full quiet mark again before the
   * request lane answered (16.9-23 s per page, 4-9 s of real fetching).
   * The browser lane still runs, so a page that needs rendering still wins.
   */
  private quietBrowserHosts = laneMemoryStore("quiet-browser-host");
  /**
   * Hosts whose anti-bot challenge the request lane cannot pass while the
   * browser lane solves it. prod 2026-12-07 (kHcXkg): a publisher answered
   * the browser after 20.4 s of supplier time while every hedged request
   * lane failed with "Cloudflare was not solved on requestType request".
   * Their pages go straight to the browser lane: no extra request call at
   * the quiet mark. If the browser fails, the request fallback uses the
   * premium pool because the default pool already failed the challenge.
   */
  private browserHosts = laneMemoryStore("browser-host");
  /** Exact URLs where request mode was refused while the browser answered. */
  private browserOnlyUrls = laneMemoryStore("browser-only-url");
  /** Exact URLs where a verified challenge made the direct lane worth trying first. */
  challengeWallUrls = laneMemoryStore("challenge-wall-url");
  private readonly CHALLENGE_WALL_MEMORY_MS = 6 * 60 * 60 * 1000;
  private readonly HOST_REFUSAL_MEMORY_MS = 2 * 60 * 1000;
  private readonly REQUEST_MODE_PREFERENCE_MS = 30 * 60 * 1000;
  /**
   * A site whose anti-bot challenge the supplier reported unsolved in request
   * mode keeps that protection for hours, not minutes. prod 01WZYSiY_a6BbeGc
   * 2026-12-20..27: 8-22 such recoveries a day, each paying the browser's
   * 12 s quiet mark, a request call and a premium call (two error rows)
   * before the browser answered at 23-32 s. The newest evidence still
   * replaces this memory.
   */
  private readonly BROWSER_HOST_MEMORY_MS = 6 * 60 * 60 * 1000;
  private readonly MAX_REQUEST_MODE_PREFERENCES = 256;
  /**
   * Lane memory (request-mode URLs, quiet-browser and browser hosts,
   * browser-only URLs) is shared across nodes and deploys like the
   * direct-first hosts: in process memory every deploy forgot it.
   */
  requestModeUrls = laneMemoryStore("request-url");
  /**
   * Hosts learned direct-first from outcomes, shared across nodes and
   * deploys (prod mW-EEw416SCSk-3U: docs.stripe.com was learned 12-18 21:19
   * in one process's memory, every deploy forgot it, and the paid scraper
   * failed on it again).
   */
  private readonly directFirstLearned: SharedExpiryStore =
    createSharedExpiryStore(DIRECT_FIRST_LEARNED_KEY_PREFIX, realtimeRedisKv);
  /**
   * Hosts that answered a verified 403 or 429 in the last
   * HOST_REFUSAL_MEMORY_MS. prod 2026-12-07 21:01 (yM6fG744NllD3z5M): a model
   * fetched seven guessed pages of one Vercel site in parallel; the site
   * answered 404 five times, then 403, and the next fetch got no headers on
   * either lane (50 s browser, 25 s request through a Polish exit) while
   * other fetches of this process received scraper headers. The site was
   * holding our exits after refusing them, not the supplier failing.
   */
  private readonly hostRefusals = new Map<
    string,
    { statusCode: number; at: number }
  >();

  private static hostOf(url: string): string | undefined {
    return URL.parse(url)?.hostname;
  }

  /** Forget this process's lane memory (tests; Redis keys keep their TTL). */
  clearLaneMemoryForTest(): void {
    this.quietBrowserHosts = laneMemoryStore("quiet-browser-host");
    this.browserHosts = laneMemoryStore("browser-host");
    this.browserOnlyUrls = laneMemoryStore("browser-only-url");
    this.requestModeUrls = laneMemoryStore("request-url");
    this.challengeWallUrls = laneMemoryStore("challenge-wall-url");
  }

  async isQuietBrowserHost(url: string): Promise<boolean> {
    const host = URL.parse(url)?.hostname;
    return (
      host !== undefined &&
      (await this.quietBrowserHosts.until(host, Date.now())) !== undefined
    );
  }

  async rememberQuietBrowserHost(url: string): Promise<void> {
    const host = URL.parse(url)?.hostname;
    if (host === undefined) {
      return;
    }
    // One lane decision per host: the newest evidence wins.
    await this.browserHosts.forget(host);
    const now = Date.now();
    await this.quietBrowserHosts.record(
      host,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }

  async directFirstSource(
    url: string,
  ): Promise<DirectFirstEvidence["source"] | undefined> {
    const host = LaneMemory.hostOf(url);
    if (host === undefined) {
      return undefined;
    }
    if (
      (await this.challengeWallUrls.until(cacheKey(url), Date.now())) !==
      undefined
    ) {
      return "challenge-wall";
    }
    if (
      DIRECT_FIRST_SEED_HOSTS.has(host) ||
      isOwnPublicPage(url, coreEnv.NEXT_PUBLIC_APP_URL)
    ) {
      return "seed";
    }
    return (await this.directFirstLearned.until(host, Date.now())) === undefined
      ? undefined
      : "learned";
  }

  async learnDirectFirstHost(url: string): Promise<void> {
    const host = LaneMemory.hostOf(url);
    if (host === undefined) {
      return;
    }
    const now = Date.now();
    await this.directFirstLearned.record(
      host,
      now + DIRECT_FIRST_LEARNED_MS,
      now,
    );
  }

  /** A blocked host leaves the learned list; seeds are retried after it. */
  async forgetDirectFirstHost(url: string): Promise<void> {
    const host = LaneMemory.hostOf(url);
    if (host !== undefined) {
      await this.directFirstLearned.forget(host);
    }
  }

  async isBrowserHost(url: string): Promise<boolean> {
    const host = LaneMemory.hostOf(url);
    return (
      host !== undefined &&
      (await this.browserHosts.until(host, Date.now())) !== undefined
    );
  }

  rememberHostRefusal(url: string, statusCode: number): void {
    const host = LaneMemory.hostOf(url);
    if (host === undefined) {
      return;
    }
    this.hostRefusals.delete(host);
    this.hostRefusals.set(host, { statusCode, at: Date.now() });
    if (this.hostRefusals.size > this.MAX_REQUEST_MODE_PREFERENCES) {
      const oldest = this.hostRefusals.keys().next().value;
      if (oldest !== undefined) {
        this.hostRefusals.delete(oldest);
      }
    }
  }

  recentHostRefusal(
    url: string,
  ): { statusCode: number; msSinceRefusal: number } | undefined {
    const host = LaneMemory.hostOf(url);
    const refusal =
      host === undefined ? undefined : this.hostRefusals.get(host);
    if (host === undefined || refusal === undefined) {
      return undefined;
    }
    const msSinceRefusal = Date.now() - refusal.at;
    if (msSinceRefusal > this.HOST_REFUSAL_MEMORY_MS) {
      this.hostRefusals.delete(host);
      return undefined;
    }
    return { statusCode: refusal.statusCode, msSinceRefusal };
  }

  async rememberChallengeWall(url: string): Promise<void> {
    const now = Date.now();
    await this.challengeWallUrls.record(
      cacheKey(url),
      now + this.CHALLENGE_WALL_MEMORY_MS,
      now,
    );
  }

  async rememberBrowserHost(url: string): Promise<void> {
    const host = LaneMemory.hostOf(url);
    if (host === undefined) {
      return;
    }
    // One lane decision per host: the newest evidence wins.
    await this.quietBrowserHosts.forget(host);
    const now = Date.now();
    await this.browserHosts.record(
      host,
      now + this.BROWSER_HOST_MEMORY_MS,
      now,
    );
  }

  async rememberRequestMode(urlKey: string): Promise<void> {
    const now = Date.now();
    await this.requestModeUrls.record(
      urlKey,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }

  async isBrowserOnlyUrl(urlKey: string): Promise<boolean> {
    return (await this.browserOnlyUrls.until(urlKey, Date.now())) !== undefined;
  }

  async rememberBrowserOnlyUrl(urlKey: string): Promise<void> {
    const now = Date.now();
    await this.browserOnlyUrls.record(
      urlKey,
      now + this.REQUEST_MODE_PREFERENCE_MS,
      now,
    );
  }
}
