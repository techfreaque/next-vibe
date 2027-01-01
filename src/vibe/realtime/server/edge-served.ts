/**
 * Per-node, per-minute count of requests our public edge forwarded to this
 * node's app. The client-log intake reads it to tell an outage on the
 * visitor's own network (our edge served other people the whole time) from
 * an outage of our edge (a gap minute), which look the same from the browser.
 *
 * Counted: every request an edge forwarded (a valid `x-vibe-edge-request-id`),
 * under the edge the visitor reached. A request the peer edge relayed here
 * carries `x-vibe-edge-relayed: 1` (ha/edge-lb/routing/headers.caddy, which
 * replaces any client copy and keeps every `x-ha-*` header from the app), so it
 * counts for the PEER: that edge served the visitor. Lanes do not matter: a last-lane request still proves its edge
 * answered. Keying by the app instead missed every request of an edge that
 * prefers its peer (prod r1219o: S1 under `prefer-peer.s1` sent its traffic
 * to S2's app as relays, S1's app saw only last-lane fallbacks, and s1 read
 * as all gap minutes).
 *
 * Needs HA_NODE (which edge this is) and the shared Redis; without either
 * nothing is counted and every read answers null (no proof). Evidence only:
 * never throws, never delays a request.
 */

import type { Redis } from "ioredis";

import { readEdgeRequestId } from "../core/proxy-timing";
import { realtimeEnv } from "./env";
import {
  OUTAGE_EVIDENCE_TTL_MS,
  requestReceiptRedisConnection,
} from "./request-receipts";

export type EdgeNode = "s1" | "s2";

const KEY_PREFIX = "edge-served:";
/** Set by the receiving edge on a request the peer edge relayed. */
const RELAYED_HEADER = "x-vibe-edge-relayed";
const MINUTE_MS = 60_000;
const FLUSH_MS = 10_000;
/**
 * A request early in a minute is written by the next flush, up to FLUSH_MS
 * later. Until two flushes have passed, a zero says nothing about the edge.
 */
const COUNTS_WRITTEN_AFTER_MS = 2 * FLUSH_MS;
const TTL_SECONDS = OUTAGE_EVIDENCE_TTL_MS / 1000;
/** Counts older than this may be gone, so no longer window has a proof. */
export const EDGE_SERVED_MAX_WINDOW_MINUTES =
  OUTAGE_EVIDENCE_TTL_MS / MINUTE_MS;

/** Where the counts live; swapped in tests. */
export interface EdgeServedStore {
  add(node: EdgeNode, counts: ReadonlyMap<number, number>): Promise<void>;
  read(node: EdgeNode, minutes: readonly number[]): Promise<number[] | null>;
}

function redisStore(
  connection: () => Promise<Redis> | undefined,
): EdgeServedStore {
  return {
    async add(node, counts) {
      const pending = connection();
      if (!pending) {
        return;
      }
      const redis = await pending;
      const key = KEY_PREFIX + node;
      const pipeline = redis.pipeline();
      for (const [minute, count] of counts) {
        pipeline.hincrby(key, String(minute), count);
      }
      pipeline.expire(key, TTL_SECONDS);
      await pipeline.exec();
    },
    async read(node, minutes) {
      const pending = connection();
      if (!pending) {
        return null;
      }
      const values = await (
        await pending
      ).hmget(KEY_PREFIX + node, ...minutes.map(String));
      return values.map((value) => {
        const count = value === null ? 0 : Number(value);
        return Number.isFinite(count) && count > 0 ? count : 0;
      });
    },
  };
}

const defaultStore = redisStore(requestReceiptRedisConnection);

const pending = new Map<EdgeNode, Map<number, number>>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleFlush(store: EdgeServedStore): void {
  if (flushTimer !== null) {
    return;
  }
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushEdgeServed(store);
  }, FLUSH_MS);
}

/** Sends the counts gathered since the last flush. */
export async function flushEdgeServed(
  store: EdgeServedStore = defaultStore,
): Promise<void> {
  const batches = [...pending];
  pending.clear();
  for (const [node, counts] of batches) {
    try {
      await store.add(node, counts);
    } catch {
      // Lost counts read as gap minutes: no proof, never a false one.
    }
  }
}

function peerOf(node: EdgeNode): EdgeNode {
  return node === "s1" ? "s2" : "s1";
}

/** Count one request the proxy accepted. Cheap; call for every request. */
export function noteEdgeServedRequest(
  headers: { get: (name: string) => string | null },
  now: number = Date.now(),
  node: EdgeNode | undefined = realtimeEnv.HA_NODE,
  store: EdgeServedStore = defaultStore,
): void {
  if (
    node === undefined ||
    readEdgeRequestId(headers.get("x-vibe-edge-request-id") ?? undefined) ===
      null
  ) {
    return;
  }
  const servedBy = headers.get(RELAYED_HEADER) === "1" ? peerOf(node) : node;
  const minute = Math.floor(now / MINUTE_MS);
  const counts = pending.get(servedBy) ?? new Map<number, number>();
  counts.set(minute, (counts.get(minute) ?? 0) + 1);
  pending.set(servedBy, counts);
  scheduleFlush(store);
}

/**
 * Requests the node's edge served in each minute touching [from, to], or null
 * when the node is unknown, the window is invalid or too long, or the counts
 * cannot be read. A zero is a gap minute. A minute too young to have its counts
 * written is left out (prod 76VcMk1v9iafeBT3: reported 3 s into a minute, read
 * as a gap); a window of nothing else answers null.
 */
export async function readEdgeServedWindow(
  node: string | null,
  from: number,
  to: number,
  store: EdgeServedStore = defaultStore,
  now: number = Date.now(),
): Promise<{ node: EdgeNode; minutes: Record<string, number> } | null> {
  if (node !== "s1" && node !== "s2") {
    return null;
  }
  if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) {
    return null;
  }
  const first = Math.floor(from / MINUTE_MS);
  const last = Math.floor(to / MINUTE_MS);
  if (last - first + 1 > EDGE_SERVED_MAX_WINDOW_MINUTES) {
    return null;
  }
  const minutes: number[] = [];
  for (let minute = first; minute <= last; minute++) {
    minutes.push(minute);
  }
  try {
    const counts = await store.read(node, minutes);
    if (counts === null || counts.length !== minutes.length) {
      return null;
    }
    const known = minutes
      .map((minute, index) => ({
        startsAt: minute * MINUTE_MS,
        count: counts[index] ?? 0,
      }))
      .filter(
        ({ startsAt, count }) =>
          count > 0 || now - startsAt >= COUNTS_WRITTEN_AFTER_MS,
      );
    if (known.length === 0) {
      return null;
    }
    return {
      node,
      minutes: Object.fromEntries(
        known.map(({ startsAt, count }) => [
          new Date(startsAt).toISOString(),
          count,
        ]),
      ),
    };
  } catch {
    return null;
  }
}

/** Test hook. */
export function resetEdgeServedForTest(): void {
  pending.clear();
  if (flushTimer !== null) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
}
