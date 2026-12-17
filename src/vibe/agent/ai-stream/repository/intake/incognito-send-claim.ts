/**
 * Idempotency for incognito sends. Incognito messages are never stored, so the
 * stored-message check that makes a resent send safe cannot see them. The
 * browser sends an incognito send again, unchanged, when its upload died on
 * the wire (prod a_YdKZQAtIFQSIjI: 1 MB form-data POSTs, "Load failed"). If
 * the first copy did arrive, this claim answers the copy as accepted instead
 * of starting a second run (and a second charge).
 *
 * The claim is shared across HA nodes through Redis (SET NX with a TTL) when
 * the instance runs its realtime layer on Redis; a resend can land on the
 * other node. Without Redis, or while Redis is unreachable, the claim falls
 * back to this process.
 */

import "server-only";

import type { Redis } from "ioredis";

import { DefaultFolderId } from "../../../../core/execution-context";
import { realtimeEnv } from "../../../../realtime/server/env";
import { INCOGNITO_SEND_CLAIM_TTL_MS } from "../../stream/constants";
const MAX_CLAIMS = 5000;
const REDIS_TIMEOUT_MS = 1500;
const KEY_PREFIX = "ai-stream:incognito-send:";

/** Claims a key once across all nodes; false when it already exists. */
export interface SendClaimStore {
  claim(key: string, ttlMs: number): Promise<boolean>;
}

const localClaims = new Map<string, number>();

function pruneLocal(now: number): void {
  for (const [key, claimedAt] of localClaims) {
    if (
      now - claimedAt <= INCOGNITO_SEND_CLAIM_TTL_MS &&
      localClaims.size <= MAX_CLAIMS
    ) {
      break;
    }
    localClaims.delete(key);
  }
}

function claimLocal(key: string, now: number): boolean {
  pruneLocal(now);
  const claimedAt = localClaims.get(key);
  if (
    claimedAt !== undefined &&
    now - claimedAt <= INCOGNITO_SEND_CLAIM_TTL_MS
  ) {
    return false;
  }
  localClaims.set(key, now);
  return true;
}

declare global {
  var __vibeIncognitoSendRedis: Promise<Redis> | undefined;
}

function redisConnection(): Promise<Redis> | undefined {
  const url = realtimeEnv.REDIS_URL;
  if (realtimeEnv.WS_PUBSUB_TYPE !== "redis" || !url) {
    return undefined;
  }
  globalThis.__vibeIncognitoSendRedis ??= import("ioredis").then(
    ({ default: RedisClient }) => {
      const client = new RedisClient(url, {
        commandTimeout: REDIS_TIMEOUT_MS,
        connectTimeout: REDIS_TIMEOUT_MS,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 0,
      });
      client.on("error", () => {
        // The process-local claim stays active while Redis is down.
      });
      return client;
    },
  );
  return globalThis.__vibeIncognitoSendRedis;
}

const defaultStore: SendClaimStore = {
  async claim(key, ttlMs) {
    const connection = redisConnection();
    if (connection) {
      try {
        const reply = await (
          await connection
        ).set(KEY_PREFIX + key, "1", "PX", ttlMs, "NX");
        return reply === "OK";
      } catch {
        // Redis unreachable: this process is the best available witness.
      }
    }
    return claimLocal(key, Date.now());
  },
};

/**
 * Claims an incognito send. Resolves true when this userMessageId was already
 * claimed by the same owner on any node (a duplicate copy), false for the
 * first copy and for every request that is not an incognito send.
 */
export async function isDuplicateIncognitoSend(
  data: {
    operation?: string | null;
    rootFolderId?: string | null;
    threadId?: string | null;
    userMessageId?: string | null;
  },
  ownerKey: string,
  store: SendClaimStore = defaultStore,
): Promise<boolean> {
  if (
    data.operation !== "send" ||
    data.rootFolderId !== DefaultFolderId.INCOGNITO ||
    !data.threadId ||
    !data.userMessageId
  ) {
    return false;
  }
  const key = `${ownerKey}:${data.threadId}:${data.userMessageId}`;
  return !(await store.claim(key, INCOGNITO_SEND_CLAIM_TTL_MS));
}

export function resetIncognitoSendClaimsForTest(): void {
  localClaims.clear();
}
