"use client";

/**
 * Coalesced realtime cache writes.
 *
 * Streaming events (content/reasoning/compacting deltas, tool-input deltas,
 * token counts) arrive as dozens of WebSocket frames per second. Writing each
 * one to the React Query cache on its own made every frame a separate
 * synchronous re-render of every subscriber (the whole thread view). On slow
 * phones that is a commit storm: React counts each such commit as "nested"
 * while other work is still queued, and crosses its update-depth limit
 * (prod React #185 on mobile thread pages, 2026-11-30).
 *
 * Writes queued here are applied per cache key, in arrival order, in ONE
 * setQueryData call at the next animation frame (or after a short timeout
 * when frames are not running, e.g. a hidden tab). The composed updaters give
 * exactly the cache state the individual writes would have produced.
 *
 * One write per frame still filled the main thread wherever drawing takes
 * longer than a frame: a long answer kept the page 90 % busy, too busy to type
 * or scroll. So the page rests after each write, longer the longer it drew.
 *
 * Callers must flush a key before any write or side effect that has to see
 * the queued writes (events with onEvent callbacks, refetches).
 */

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { ResponseType } from "../../core/route/response.schema";
import { queryClient } from "./store";

export type CachedEndpointResponse = ResponseType<
  CreateApiEndpointAny["types"]["ResponseOutput"]
>;

export type CacheWriteUpdater = (
  existing: CachedEndpointResponse | undefined,
) => CachedEndpointResponse | undefined;

/** Upper bound on how long a queued write waits when no frame comes. */
export const COALESCED_WRITE_MAX_DELAY_MS = 50;

/** Rest per time spent drawing: updates take a third of the page's time at most. */
const REST_PER_DRAW = 2;
/** Longest rest, so text keeps flowing on a very slow device. */
export const COALESCED_WRITE_MAX_REST_MS = 200;

const pendingWrites = new Map<string, CacheWriteUpdater[]>();
let isDrawing = false;
let restUntil = 0;
let frameId: number | null = null;
let timerId: ReturnType<typeof setTimeout> | null = null;

function cancelScheduledFlush(): void {
  if (frameId !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(frameId);
  }
  frameId = null;
  if (timerId !== null) {
    clearTimeout(timerId);
  }
  timerId = null;
}

function flushAll(): void {
  cancelScheduledFlush();
  const startedAt = performance.now();
  isDrawing = true;
  flushCacheWrites();
  // The query client tells React in a zero timeout; this one runs after it.
  setTimeout(() => {
    const drawnAt = performance.now();
    isDrawing = false;
    restUntil =
      drawnAt +
      Math.min(
        (drawnAt - startedAt) * REST_PER_DRAW,
        COALESCED_WRITE_MAX_REST_MS,
      );
    if (pendingWrites.size > 0) {
      scheduleFlush();
    }
  }, 0);
}

function scheduleFlush(): void {
  if (isDrawing || frameId !== null || timerId !== null) {
    return;
  }
  const rest = restUntil - performance.now();
  if (rest > 0) {
    timerId = setTimeout(() => {
      timerId = null;
      scheduleFlush();
    }, rest);
    return;
  }
  if (typeof requestAnimationFrame === "function") {
    frameId = requestAnimationFrame(flushAll);
  }
  // Frames stop in hidden tabs; the timeout keeps the cache current there.
  timerId = setTimeout(flushAll, COALESCED_WRITE_MAX_DELAY_MS);
}

/** Queue a cache write for `cacheKey`; applied with the others at the next flush. */
export function enqueueCacheWrite(
  cacheKey: string,
  updater: CacheWriteUpdater,
): void {
  const queue = pendingWrites.get(cacheKey);
  if (queue) {
    queue.push(updater);
  } else {
    pendingWrites.set(cacheKey, [updater]);
  }
  scheduleFlush();
}

/** Apply the queued writes of one key (or of every key) now. */
export function flushCacheWrites(cacheKey?: string): void {
  const keys = cacheKey === undefined ? [...pendingWrites.keys()] : [cacheKey];
  for (const key of keys) {
    const queue = pendingWrites.get(key);
    if (!queue) {
      continue;
    }
    pendingWrites.delete(key);
    queryClient.setQueryData(
      [key],
      (existing: CachedEndpointResponse | undefined) =>
        queue.reduce<CachedEndpointResponse | undefined>(
          (current, updater) => updater(current),
          existing,
        ),
    );
  }
  if (pendingWrites.size === 0) {
    cancelScheduledFlush();
  }
}

/** Number of queued writes for a key (tests / diagnostics). */
export function pendingCacheWriteCount(cacheKey: string): number {
  return pendingWrites.get(cacheKey)?.length ?? 0;
}
