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
 * clearly faster than what the slow one delivers now. Only independently
 * pinned builds with matching capabilities and a safe tariff can switch.
 * Measurements come from ordinary traffic on each route. A slow or stale
 * route does not get extra customer requests to measure it.
 *
 * The waits live in Redis, so both nodes and the next release see the same
 * state. Each process works on its own copy, refreshed in the background; no
 * request waits for it. Without Redis the copy is all there is.
 */

import "server-only";

import type { Redis } from "ioredis";
import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";

import {
  getProviderSettlementFactor,
  isModelOptionTokenBased,
  listedTokenRateToCredits,
  type ModelOptionTokenBased,
  ownerSubscriptionName,
  providerUsdToCredits,
} from "../../../models/models";
import { tokenTariffs } from "../../../models/pricing/token-tariffs";
import {
  type ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
  getChatModelById,
  settlesOnWireReceipt,
} from "../../models";
import { ROUTE_STALL_HOLD_MS } from "./route-stall-breaker";

export interface SpeedRoute {
  readonly apiProvider: string;
  readonly providerModel: string;
  readonly endpoint?: string;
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
const KEPT_FOR_MS = 14 * 24 * 60 * 60_000;
const SYNC_MS = 5_000;
const KEY_PREFIX = "route-speed:";

interface RouteSpeed {
  /** Newest first. */
  waits: Wait[];
  syncedAt: number;
  alternate?: SpeedRoute;
  returnedAt?: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeRouteSpeeds: Map<string, RouteSpeed> | undefined;
}

const speeds: Map<string, RouteSpeed> = (globalThis.__vibeRouteSpeeds ??=
  new Map<string, RouteSpeed>());

function keyOf(route: SpeedRoute): string {
  return route.endpoint === undefined
    ? `${KEY_PREFIX}${route.apiProvider}:${route.providerModel}`
    : `${KEY_PREFIX}endpoint:${JSON.stringify([
        route.apiProvider,
        route.providerModel,
        route.endpoint,
      ])}`;
}

function speedOf(key: string): RouteSpeed {
  const known = speeds.get(key);
  if (known) {
    return known;
  }
  const created: RouteSpeed = { waits: [], syncedAt: 0 };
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
    const before = speed.waits;
    const stored = await (await connection).lrange(key, 0, KEPT_WAITS - 1);
    const refreshed = stored
      .map(parseWait)
      .filter((wait): wait is Wait => wait !== null)
      .toSorted((a, b) => b.at - a.at);
    if (
      speed.waits === before &&
      (refreshed[0]?.at ?? 0) >= (before[0]?.at ?? 0)
    ) {
      speed.waits = refreshed;
    }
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
  return usualMs > 0 && recentMs >= SLOW_FACTOR * usualMs
    ? { recentMs, usualMs }
    : undefined;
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
  return (
    waits.length >= MIN_USUAL_WAITS &&
    oldest !== undefined &&
    now - oldest.at <= ROUTE_STALL_HOLD_MS &&
    slow.recentMs >= SLOW_FACTOR * Math.max(median(waits), median(recent)) &&
    routeSlowness(other, now) === undefined
  );
}

function unitRates(
  route: ModelOptionTokenBased,
  input = route.inputTokenCost,
): number[] {
  const write = route.cacheWriteTokenCost ?? input;
  return [
    input,
    route.outputTokenCost,
    route.cacheReadTokenCost ?? input,
    write,
    route.cacheWrite1hTokenCost ?? Math.max(write, 2 * input),
    route.imageOutputTokenCost ?? route.outputTokenCost,
  ];
}

/** Every possible composer route must quote at least these serving rates. */
function withinShownPrice(
  candidate: ModelOptionTokenBased & { id: ChatModelId },
): boolean {
  if (settlesOnWireReceipt(candidate) || tokenTariffs(candidate).length) {
    return false;
  }
  const rates = unitRates(
    candidate,
    Math.max(candidate.inputTokenCost, candidate.maxInputTokenCost ?? 0),
  ).map((rate) =>
    providerUsdToCredits(
      rate * getProviderSettlementFactor(candidate.apiProvider),
      candidate,
    ),
  );
  // The composer derives its route from role, available providers and the
  // presence of pictures. Checking every catalog possibility (including
  // the static fallback) avoids assuming the serving route is its quote.
  return [
    getChatModelById(candidate.id),
    ...chatModelOptionsPool.filter((route) => route.id === candidate.id),
  ].every(
    (shown) =>
      isModelOptionTokenBased(shown) &&
      ownerSubscriptionName(shown) === null &&
      shown.quotaFirst !== true &&
      tokenTariffs(shown).length === 0 &&
      unitRates(shown).every(
        (rate, index) =>
          (rates[index] ?? Infinity) <= listedTokenRateToCredits(rate, shown),
      ),
  );
}

function isInterchangeable(
  route: ChatModelOption,
  candidate: ChatModelOption,
): boolean {
  return (
    route.id === candidate.id &&
    isModelOptionTokenBased(route) &&
    isModelOptionTokenBased(candidate) &&
    !!route.speedRoutingBuild &&
    !!candidate.speedRoutingBuild &&
    route.speedRoutingBuild.checkpoint ===
      candidate.speedRoutingBuild.checkpoint &&
    route.speedRoutingBuild.quantization ===
      candidate.speedRoutingBuild.quantization &&
    route.nativeTools !== undefined &&
    route.nativeTools === candidate.nativeTools &&
    route.supportsTools === candidate.supportsTools &&
    route.contextWindow === candidate.contextWindow &&
    route.maxOutputTokens === candidate.maxOutputTokens &&
    JSON.stringify(route.inputs) === JSON.stringify(candidate.inputs) &&
    JSON.stringify(route.outputs) === JSON.stringify(candidate.outputs) &&
    JSON.stringify(route.features) === JSON.stringify(candidate.features) &&
    JSON.stringify(route.mediaLimits) ===
      JSON.stringify(candidate.mediaLimits) &&
    withinShownPrice(candidate)
  );
}

/**
 * The host this request goes to instead of its slow route, if any. `find`
 * returns the model's next eligible route that passes the given check.
 */
export function fasterHost<R extends ChatModelOption>(
  route: R,
  find: (isFaster: (other: R) => boolean) => R | undefined,
  now: number = Date.now(),
): { readonly host: R; readonly slowness: RouteSlowness } | undefined {
  if (!isModelOptionTokenBased(route) || !route.speedRoutingBuild) {
    return undefined;
  }
  return fasterMeasuredRoute<R>(
    route,
    (isFaster) =>
      find((other) => isInterchangeable(route, other) && isFaster(other)),
    now,
  );
}

/**
 * Compare routes already verified by the caller to serve the same build,
 * capabilities and tariff. The selected alternate must have fresh evidence.
 */
export function fasterMeasuredRoute<R extends SpeedRoute>(
  route: R,
  find: (isFaster: (other: R) => boolean) => R | undefined,
  now: number = Date.now(),
): { readonly host: R; readonly slowness: RouteSlowness } | undefined {
  const speed = knownSpeed(route, now);
  const oldestRecent = speed.waits[RECENT_WAITS - 1];
  if (
    speed.returnedAt !== undefined &&
    (!oldestRecent || oldestRecent.at <= speed.returnedAt)
  ) {
    return undefined;
  }
  const slowness = routeSlowness(route, now);
  const alternate = speed.alternate;
  if (alternate && (!slowness || !isFasterHost(alternate, slowness, now))) {
    // Let ordinary traffic establish a new full window after re-entry.
    // The same old primary samples cannot send the next turn away again.
    speed.alternate = undefined;
    speed.returnedAt = now;
    return undefined;
  }
  const host =
    slowness &&
    find(
      (other) =>
        (!alternate || keyOf(alternate) === keyOf(other)) &&
        isFasterHost(other, slowness, now),
    );
  if (host && slowness) {
    speed.alternate = host;
    return { host, slowness };
  }
  return undefined;
}

/** Test helper: forget every measured wait. */
export function clearRouteSpeeds(): void {
  speeds.clear();
}
