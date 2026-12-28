/**
 * How long each chat route took to its first output, and whether a slow route
 * should hand the NEXT request to another host of the same model.
 *
 * Prod 2026-12-15..28, 119,296 requests: hosts have slow spells, and the hosts
 * of one model are not slow together. While DeepSeek V4.1 Flash 1214
 * Uncensored waited 9.0 s (median, usual 2.7 s) on its first host, its other
 * host answered in 0.9 s as always.
 *
 * Every number is the route's own: its usual wait is the median of its last
 * answers, slow is a multiple of that, and the other host must usually be
 * clearly faster than what the slow one delivers now. (Played back on the same
 * requests, a rule without the second half moved GLM 5.3 Uncensored to a host
 * that is slower than the first one's slow spell.) A running answer is never
 * touched. While a route is slow, one request in five still goes there: its
 * waits show when the route is fast again, and it leads again by itself.
 *
 * The waits live in Redis, so both nodes and the next release see the same
 * state. Each process works on its own copy, refreshed in the background; no
 * request waits for it. Without Redis the copy is all there is.
 */

import "server-only";

import type { Redis } from "ioredis";
import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";

import { ROUTE_STALL_HOLD_MS } from "./route-stall-breaker";

export interface SpeedRoute {
  readonly apiProvider: string;
  readonly providerModel: string;
}

interface Wait {
  readonly at: number;
  readonly ms: number;
}

/** The last waits decide whether a route is slow now. */
const RECENT_WAITS = 5;
/** The waits a route's usual value is taken from. */
const KEPT_WAITS = 200;
const MIN_USUAL_WAITS = 20;
const SLOW_FACTOR = 3;
/** One request in this many still measures a slow route. */
const PROBE_EVERY = 5;
const KEPT_FOR_MS = 14 * 24 * 60 * 60_000;
const SYNC_MS = 5_000;
const KEY_PREFIX = "route-speed:";

interface RouteSpeed {
  /** Newest first. */
  waits: Wait[];
  syncedAt: number;
  /** Requests that found the route slow. */
  asked: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeRouteSpeeds: Map<string, RouteSpeed> | undefined;
}

const speeds: Map<string, RouteSpeed> = (globalThis.__vibeRouteSpeeds ??=
  new Map<string, RouteSpeed>());

function keyOf(route: SpeedRoute): string {
  return `${KEY_PREFIX}${route.apiProvider}:${route.providerModel}`;
}

function speedOf(key: string): RouteSpeed {
  const known = speeds.get(key);
  if (known) {
    return known;
  }
  const created: RouteSpeed = { waits: [], syncedAt: 0, asked: 0 };
  speeds.set(key, created);
  return created;
}

function median(waits: readonly Wait[]): number {
  const sorted = waits.map((wait) => wait.ms).toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

function parseWait(stored: string): Wait | null {
  const [at, ms] = stored.split(":").map(Number);
  return at !== undefined &&
    ms !== undefined &&
    Number.isFinite(at) &&
    Number.isFinite(ms)
    ? { at, ms }
    : null;
}

async function refresh(
  key: string,
  speed: RouteSpeed,
  connection: Promise<Redis>,
): Promise<void> {
  try {
    const stored = await (await connection).lrange(key, 0, KEPT_WAITS - 1);
    speed.waits = stored
      .map(parseWait)
      .filter((wait): wait is Wait => wait !== null);
  } catch {
    // Redis unreachable: this process keeps what it measured itself.
  }
}

/** The route's waits as this process knows them; refreshed behind the call. */
function knownSpeed(route: SpeedRoute, now: number): RouteSpeed {
  const key = keyOf(route);
  const speed = speedOf(key);
  const connection = realtimeRedis();
  if (connection && now - speed.syncedAt >= SYNC_MS) {
    speed.syncedAt = now;
    void refresh(key, speed, connection);
  }
  return speed;
}

/** A request's first output arrived `waitMs` after it was sent. */
export function recordRouteWait(
  route: SpeedRoute,
  waitMs: number,
  now: number = Date.now(),
): void {
  if (!Number.isFinite(waitMs) || waitMs < 0) {
    return;
  }
  const key = keyOf(route);
  const speed = speedOf(key);
  const ms = Math.round(waitMs);
  speed.waits = [{ at: now, ms }, ...speed.waits].slice(0, KEPT_WAITS);
  void realtimeRedis()
    ?.then((client) =>
      client
        .multi()
        .lpush(key, `${now}:${ms}`)
        .ltrim(key, 0, KEPT_WAITS - 1)
        .pexpire(key, KEPT_FOR_MS)
        .exec(),
    )
    .catch(() => undefined);
}

export interface RouteSlowness {
  readonly recentMs: number;
  readonly usualMs: number;
}

/** The route's current and usual wait while it is slow, else undefined. */
export function routeSlowness(
  route: SpeedRoute,
  now: number = Date.now(),
): RouteSlowness | undefined {
  const { waits } = knownSpeed(route, now);
  const recent = waits.slice(0, RECENT_WAITS);
  const oldest = recent.at(-1);
  if (
    waits.length < MIN_USUAL_WAITS ||
    !oldest ||
    now - oldest.at > ROUTE_STALL_HOLD_MS
  ) {
    return undefined;
  }
  const recentMs = median(recent);
  const usualMs = median(waits);
  return recentMs >= SLOW_FACTOR * usualMs ? { recentMs, usualMs } : undefined;
}

/** Whether `other` is known to answer clearly faster than the slow route now. */
function isFasterHost(
  other: SpeedRoute,
  slow: RouteSlowness,
  now: number,
): boolean {
  const { waits } = knownSpeed(other, now);
  const recent = waits.slice(0, RECENT_WAITS);
  const oldest = recent.at(-1);
  const comparisonMs =
    oldest && now - oldest.at <= ROUTE_STALL_HOLD_MS
      ? Math.max(median(waits), median(recent))
      : median(waits);
  return (
    waits.length >= MIN_USUAL_WAITS &&
    slow.recentMs >= SLOW_FACTOR * comparisonMs &&
    routeSlowness(other, now) === undefined
  );
}

/**
 * The host this request goes to instead of its slow route, if any. `find`
 * returns the model's next eligible route that passes the given check.
 */
export function fasterHost<R extends SpeedRoute>(
  route: R,
  find: (isFaster: (other: R) => boolean) => R | undefined,
  now: number = Date.now(),
): { readonly host: R; readonly slowness: RouteSlowness } | undefined {
  const slowness = routeSlowness(route, now);
  const host = slowness && find((other) => isFasterHost(other, slowness, now));
  if (!slowness || !host) {
    return undefined;
  }
  const speed = speedOf(keyOf(route));
  speed.asked += 1;
  return speed.asked % PROBE_EVERY === 0 ? undefined : { host, slowness };
}

/** Test helper: forget every measured wait. */
export function clearRouteSpeeds(): void {
  speeds.clear();
}
