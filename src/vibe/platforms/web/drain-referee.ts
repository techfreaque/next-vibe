/**
 * Second look at a drain request, so that a request left behind cannot stop
 * the whole pair. A draining node starts no scheduled task and hands its AI
 * turns over; when both nodes drain, nobody takes them. That happened for
 * twelve minutes on 2026-12-28: visitors were served, but no task started and
 * five turns waited.
 *
 * Every few seconds a draining node publishes when its request was written and
 * reads the peer's. If both drain, exactly one goes on working: the one with
 * the older request, which a release has left behind, while the newer one may
 * be replaced any moment. Requests written within {@link SAME_TIME_MS} of each
 * other are ordered by node name, since each node's own clock wrote them. Both
 * nodes compare the same two values, so they reach the same answer.
 *
 * A request older than any release waits is overruled as well.
 *
 * The standby's task pulse reads the same board, to start the tasks that a
 * draining main node leaves.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { join } from "node:path";

import { allowProcessExit } from "../../core/utils/allow-process-exit";
import type { EndpointLogger } from "../../logger/types";
import { realtimeEnv } from "../../realtime/server/env";
import { requestReceiptRedisConnection } from "../../realtime/server/request-receipts";
import { DRAIN_DIR, OVERRULED_FILE } from "./drain";

const KEY_PREFIX = "app-drain:";
const CHECK_MS = 5000;
/** A node that stopped publishing is no longer known to drain. */
const PUBLISH_TTL_MS = 20_000;
/** Clocks of the two nodes may differ by less than this. */
export const SAME_TIME_MS = 60_000;
/**
 * `scripts/ha-node-drain.sh` gives up on a drain after two hours
 * (HA_DRAIN_MAX_WAIT) and writes a new request for each phase.
 */
export const LONGEST_DRAIN_MS = 135 * 60_000;

/** When each draining node's request was written, shared by both nodes. */
export interface DrainBoard {
  publish(node: string, requestedAt: number): Promise<void>;
  read(node: string): Promise<number | null>;
}

const redisBoard: DrainBoard = {
  async publish(node, requestedAt) {
    const redis = await requestReceiptRedisConnection();
    await redis?.set(
      KEY_PREFIX + node,
      String(requestedAt),
      "PX",
      PUBLISH_TTL_MS,
    );
  },
  async read(node) {
    const redis = await requestReceiptRedisConnection();
    const value = Number((await redis?.get(KEY_PREFIX + node)) ?? Number.NaN);
    return Number.isFinite(value) ? value : null;
  },
};

const peerOf = (node: string): string => (node === "s1" ? "s2" : "s1");

let peerDrainSeenAt = Number.NEGATIVE_INFINITY;

/**
 * True while the other node drains, and for `holdMs` after it last said so: its
 * container is replaced at the end of a drain and publishes nothing meanwhile.
 */
export async function peerDrainedWithin(
  holdMs: number,
  {
    node = realtimeEnv.HA_NODE,
    board = redisBoard,
    now = Date.now(),
  }: { node?: string; board?: DrainBoard; now?: number } = {},
): Promise<boolean> {
  if (!node) {
    return false;
  }
  try {
    if ((await board.read(peerOf(node))) !== null) {
      peerDrainSeenAt = now;
    }
  } catch {
    // Without the shared board the last answer counts until it is too old.
  }
  return now - peerDrainSeenAt <= holdMs;
}

/** Why this node goes on working although it was asked to drain. */
export function overruleReason(own: {
  node: string | undefined;
  requestedAt: number;
  peer: { node: string; requestedAt: number } | null;
  now: number;
}): "both-draining" | "older-than-a-release" | null {
  if (own.now - own.requestedAt > LONGEST_DRAIN_MS) {
    return "older-than-a-release";
  }
  if (!own.peer || !own.node) {
    return null;
  }
  const newerBy = own.requestedAt - own.peer.requestedAt;
  const first =
    Math.abs(newerBy) <= SAME_TIME_MS ? own.node < own.peer.node : newerBy < 0;
  return first ? "both-draining" : null;
}

/** One check of this node's request. Exported for tests. */
export async function refereeDrain(options: {
  logger: EndpointLogger;
  node?: string;
  board?: DrainBoard;
  dir?: string;
  now?: number;
}): Promise<void> {
  const {
    logger,
    node = realtimeEnv.HA_NODE,
    board = redisBoard,
    dir = DRAIN_DIR,
    now = Date.now(),
  } = options;
  const requestFile = join(dir, "request");
  const overruledFile = join(dir, OVERRULED_FILE);
  if (!existsSync(requestFile)) {
    // The idle check must not block request handling on filesystem cleanup.
    await rm(overruledFile, { force: true });
    return;
  }
  const request = readFileSync(requestFile, "utf-8");
  const requestedAt = Date.parse(request.trim());
  if (Number.isNaN(requestedAt)) {
    return;
  }
  let peer: { node: string; requestedAt: number } | null = null;
  if (node) {
    const peerNode = peerOf(node);
    try {
      await board.publish(node, requestedAt);
      const peerRequestedAt = await board.read(peerNode);
      peer =
        peerRequestedAt === null
          ? null
          : { node: peerNode, requestedAt: peerRequestedAt };
    } catch {
      // Without the shared board only the age of the request counts.
    }
  }
  if (
    // The release is done waiting: this container goes away now.
    existsSync(join(dir, "ws-close")) ||
    (existsSync(overruledFile) &&
      readFileSync(overruledFile, "utf-8") === request)
  ) {
    return;
  }
  const reason = overruleReason({ node, requestedAt, peer, now });
  // The request can be lifted or renewed while the board answers.
  if (
    !reason ||
    !existsSync(requestFile) ||
    readFileSync(requestFile, "utf-8") !== request
  ) {
    return;
  }
  writeFileSync(overruledFile, request);
  logger.error("[Drain] Drain request overruled, this node goes on working", {
    reason,
    node: node ?? null,
    requestedAt: new Date(requestedAt).toISOString(),
    peerRequestedAt: peer ? new Date(peer.requestedAt).toISOString() : null,
  });
}

/** Checks this node's drain request until the returned function is called. */
export function startDrainReferee(logger: EndpointLogger): () => void {
  let checking = false;
  const timer = setInterval(() => {
    if (checking) {
      return;
    }
    checking = true;
    void refereeDrain({ logger })
      .catch(() => undefined)
      .finally(() => {
        checking = false;
      });
  }, CHECK_MS);
  allowProcessExit(timer);
  return () => clearInterval(timer);
}
