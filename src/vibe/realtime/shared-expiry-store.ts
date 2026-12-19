/**
 * Keys with an expiry time, shared across HA nodes and deploys.
 *
 * A fact learned by one process (a provider block until a time, a host that
 * serves our own fetch) used to live only in that process: the other node
 * and every process after a deploy relearned it through a failure (prod
 * YAsJZxK6li3wvahr 2026-12-15: AI/ML API blocks; prod mW-EEw416SCSk-3U
 * 2026-12-18/19: direct-first hosts learned in memory, lost at the next
 * deploy, so the paid scraper failed on them again). The value lives in
 * Redis under `<prefix><key>` with a TTL ending at its expiry whenever the
 * instance runs its realtime layer on Redis. Each process keeps its own copy,
 * which is also the fallback without Redis or while Redis is unreachable.
 */

import "server-only";

import type { Redis } from "ioredis";

import { realtimeEnv } from "./server/env";

const REDIS_TIMEOUT_MS = 1500;
const MAX_LOCAL_KEYS = 4096;

/** The key-value calls the store needs (ioredis in production). */
export interface SharedExpiryKv {
  get(key: string): Promise<string | null>;
  setWithTtl(key: string, value: string, ttlMs: number): Promise<void>;
  delete(key: string): Promise<void>;
}

declare global {
  var __vibeSharedExpiryRedis: Promise<Redis> | undefined;
}

/** Redis from the realtime config, or undefined when it does not use Redis. */
export function realtimeRedisKv(): SharedExpiryKv | undefined {
  const url = realtimeEnv.REDIS_URL;
  if (realtimeEnv.WS_PUBSUB_TYPE !== "redis" || !url) {
    return undefined;
  }
  globalThis.__vibeSharedExpiryRedis ??= import("ioredis").then(
    ({ default: RedisClient }) => {
      const client = new RedisClient(url, {
        commandTimeout: REDIS_TIMEOUT_MS,
        connectTimeout: REDIS_TIMEOUT_MS,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 0,
      });
      client.on("error", () => {
        // Each process's own copy stays active while Redis is down.
      });
      return client;
    },
  );
  const connection = globalThis.__vibeSharedExpiryRedis;
  return {
    get: async (key) => (await connection).get(key),
    setWithTtl: async (key, value, ttlMs) => {
      await (await connection).set(key, value, "PX", ttlMs);
    },
    delete: async (key) => {
      await (await connection).del(key);
    },
  };
}

export interface SharedExpiryStore {
  /** Epoch ms the key is valid until, or undefined when absent or expired. */
  until(key: string, now: number): Promise<number | undefined>;
  /** Remember the key until `until` (ignored when already past). */
  record(key: string, until: number, now: number): Promise<void>;
  /** Forget the key on every node. */
  forget(key: string): Promise<void>;
}

export function createSharedExpiryStore(
  prefix: string,
  kv: () => SharedExpiryKv | undefined,
): SharedExpiryStore {
  const local = new Map<string, number>();
  const remember = (key: string, until: number): void => {
    local.delete(key);
    local.set(key, until);
    if (local.size > MAX_LOCAL_KEYS) {
      const oldest = local.keys().next().value;
      if (oldest !== undefined) {
        local.delete(oldest);
      }
    }
  };
  return {
    async until(key, now) {
      const localUntil = local.get(key);
      if (localUntil !== undefined) {
        if (localUntil > now) {
          return localUntil;
        }
        local.delete(key);
      }
      const shared = kv();
      if (!shared) {
        return undefined;
      }
      try {
        const stored = await shared.get(prefix + key);
        const until = stored === null ? Number.NaN : Number(stored);
        if (Number.isFinite(until) && until > now) {
          remember(key, until);
          return until;
        }
      } catch {
        // Redis unreachable: only this process's copy counts.
      }
      return undefined;
    },
    async record(key, until, now) {
      if (!Number.isFinite(until) || until <= now) {
        return;
      }
      remember(key, until);
      const shared = kv();
      if (!shared) {
        return;
      }
      try {
        await shared.setWithTtl(prefix + key, String(until), until - now);
      } catch {
        // Redis unreachable: other processes learn it from their own outcome.
      }
    },
    async forget(key) {
      local.delete(key);
      const shared = kv();
      if (!shared) {
        return;
      }
      try {
        await shared.delete(prefix + key);
      } catch {
        // Redis unreachable: the key expires on its own TTL.
      }
    },
  };
}
