/**
 * AI/ML API end-user blocks, shared across HA nodes. AI/ML API answers 403
 * "requests for this end user ... are blocked until <ISO time>" for the hashed
 * end-user id we send (aimlapi-safety-identifier.ts). A block kept only in
 * one process let the other node send a request that was sure to fail
 * (prod YAsJZxK6li3wvahr, 2026-12-15). The block lives in Redis under the
 * hashed id with a TTL that ends at the provider's until-time, whenever the
 * instance runs its realtime layer on Redis; this process keeps its own copy,
 * which is also the fallback without Redis or while Redis is unreachable.
 */

import "server-only";

import type { Redis } from "ioredis";

import { realtimeEnv } from "../../../realtime/server/env";

const REDIS_TIMEOUT_MS = 1500;
const KEY_PREFIX = "aimlapi:end-user-block:";

/** The two key-value calls the block needs (ioredis in production). */
export interface EndUserBlockKv {
  get(key: string): Promise<string | null>;
  setWithTtl(key: string, value: string, ttlMs: number): Promise<void>;
}

declare global {
  var __vibeAimlapiBlockRedis: Promise<Redis> | undefined;
}

function redisKv(): EndUserBlockKv | undefined {
  const url = realtimeEnv.REDIS_URL;
  if (realtimeEnv.WS_PUBSUB_TYPE !== "redis" || !url) {
    return undefined;
  }
  globalThis.__vibeAimlapiBlockRedis ??= import("ioredis").then(
    ({ default: RedisClient }) => {
      const client = new RedisClient(url, {
        commandTimeout: REDIS_TIMEOUT_MS,
        connectTimeout: REDIS_TIMEOUT_MS,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 0,
      });
      client.on("error", () => {
        // The process-local copy stays active while Redis is down.
      });
      return client;
    },
  );
  const connection = globalThis.__vibeAimlapiBlockRedis;
  return {
    get: async (key) => (await connection).get(key),
    setWithTtl: async (key, value, ttlMs) => {
      await (await connection).set(key, value, "PX", ttlMs);
    },
  };
}

export interface EndUserBlockStore {
  /** Epoch ms until which this end user is blocked, or undefined. */
  blockedUntil(endUserId: string, now: number): Promise<number | undefined>;
  record(endUserId: string, until: number, now: number): Promise<void>;
}

export function createEndUserBlockStore(
  kv: () => EndUserBlockKv | undefined,
): EndUserBlockStore {
  const local = new Map<string, number>();
  return {
    async blockedUntil(endUserId, now) {
      const localUntil = local.get(endUserId);
      if (localUntil !== undefined) {
        if (localUntil > now) {
          return localUntil;
        }
        local.delete(endUserId);
      }
      const shared = kv();
      if (!shared) {
        return undefined;
      }
      try {
        const stored = await shared.get(KEY_PREFIX + endUserId);
        const until = stored === null ? Number.NaN : Number(stored);
        if (Number.isFinite(until) && until > now) {
          local.set(endUserId, until);
          return until;
        }
      } catch {
        // Redis unreachable: only this process's copy counts.
      }
      return undefined;
    },
    async record(endUserId, until, now) {
      if (!Number.isFinite(until) || until <= now) {
        return;
      }
      local.set(endUserId, until);
      const shared = kv();
      if (!shared) {
        return;
      }
      try {
        await shared.setWithTtl(
          KEY_PREFIX + endUserId,
          String(until),
          until - now,
        );
      } catch {
        // Redis unreachable: the other node learns the block from its own 403.
      }
    },
  };
}

export const aimlapiEndUserBlocks: EndUserBlockStore =
  createEndUserBlockStore(redisKv);
