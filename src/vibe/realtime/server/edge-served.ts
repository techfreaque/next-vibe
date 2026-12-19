/**
 * Per-node, per-minute count of requests our public edge forwarded to this
 * node's app. The client-log intake reads it to tell an outage on the
 * visitor's own network (our edge served other people the whole time) from
 * an outage of our edge (a gap minute), which look the same from the browser.
 *
 * Counted: requests the edge forwarded (a valid `x-vibe-edge-request-id`) on a
 * first lane. A request the peer edge relayed here carries
 * `x-vibe-edge-last-lane: 1` (and `x-ha-relayed-data: 1`), so it is never
 * counted: it says nothing about this node's edge. The edge sends the
 * last-lane header on EVERY proxied request, empty unless it is the last
 * lane (attempt.caddy `header_up ... {http.vars.edge_last_lane}`), so only
 * the value "1" marks it, as in the lead middleware. Some local last-lane
 * requests are left out too; an undercount only ever turns into "no proof".
 *
 * Needs HA_NODE (which edge this is) and the shared Redis; without either
 * nothing is counted and every read answers null (no proof). Evidence only:
 * never throws, never delays a request.
 */

import type { Redis } from "ioredis";

import { EDGE_LAST_LANE_HEADER, readEdgeRequestId } from "../core/proxy-timing";
import { realtimeEnv } from "./env";
import { requestReceiptRedisConnection } from "./request-receipts";

export type EdgeNode = "s1" | "s2";

const KEY_PREFIX = "edge-served:";
/** Set by the receiving edge on a request the peer edge relayed. */
const RELAYED_DATA_HEADER = "x-ha-relayed-data";
const MINUTE_MS = 60_000;
const FLUSH_MS = 10_000;
/** Outage windows are read within minutes of the report; keep a few hours. */
const TTL_SECONDS = 3 * 60 * 60;
/** The longest window a read may ask for (an outage report plus its hold). */
export const EDGE_SERVED_MAX_WINDOW_MINUTES = 15;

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

const pending = new Map<number, number>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleFlush(node: EdgeNode, store: EdgeServedStore): void {
  if (flushTimer !== null) {
    return;
  }
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushEdgeServed(node, store);
  }, FLUSH_MS);
}

/** Sends the counts gathered since the last flush. */
export async function flushEdgeServed(
  node: EdgeNode,
  store: EdgeServedStore = defaultStore,
): Promise<void> {
  if (pending.size === 0) {
    return;
  }
  const counts = new Map(pending);
  pending.clear();
  try {
    await store.add(node, counts);
  } catch {
    // Lost counts read as gap minutes: no proof, never a false one.
  }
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
      null ||
    headers.get(EDGE_LAST_LANE_HEADER) === "1" ||
    headers.get(RELAYED_DATA_HEADER) === "1"
  ) {
    return;
  }
  const minute = Math.floor(now / MINUTE_MS);
  pending.set(minute, (pending.get(minute) ?? 0) + 1);
  scheduleFlush(node, store);
}

/**
 * Requests the node's edge served in each minute touching [from, to], or null
 * when the node is unknown, the window is invalid or too long, or the counts
 * cannot be read. A zero is a gap minute.
 */
export async function readEdgeServedWindow(
  node: string | null,
  from: number,
  to: number,
  store: EdgeServedStore = defaultStore,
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
    return {
      node,
      minutes: Object.fromEntries(
        minutes.map((minute, index) => [
          new Date(minute * MINUTE_MS).toISOString(),
          counts[index] ?? 0,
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
