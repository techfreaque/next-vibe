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
 *
 * This module also owns the app's one Redis client for such shared state
 * (`realtimeRedis`): AI/ML API blocks, direct-first hosts, scraper hints,
 * incognito send claims, the card import rate limit and the HTTP refusal
 * guard used to open a client each.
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
  /** SET NX with a TTL: true when this call created the key. */
  setIfAbsent(key: string, value: string, ttlMs: number): Promise<boolean>;
  delete(key: string): Promise<void>;
  /** Number of live keys that start with `prefix` (SCAN; never a hot path). */
  countWithPrefix?(prefix: string): Promise<number>;
}

declare global {
  var __vibeSharedExpiryRedis: Promise<Redis> | undefined;
}

/**
 * The app's shared Redis client from the realtime config, or undefined when
 * the instance does not run its realtime layer on Redis. Commands fail fast
 * while Redis is down (no offline queue) so callers fall back at once; the
 * first command waits for the connection instead of failing on a client
 * that is still connecting.
 */
export function realtimeRedis(): Promise<Redis> | undefined {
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
        // Callers keep their process-local fallback while Redis is down.
      });
      return new Promise<Redis>((resolve) => {
        if (client.status === "ready") {
          resolve(client);
          return;
        }
        const done = (): void => {
          clearTimeout(timer);
          client.off("ready", done);
          resolve(client);
        };
        // Resolve either way: a client that is not ready fails each command
        // fast, which every caller already handles.
        const timer = setTimeout(done, REDIS_TIMEOUT_MS);
        client.once("ready", done);
      });
    },
  );
  return globalThis.__vibeSharedExpiryRedis;
}

/** Key-value calls on {@link realtimeRedis}, or undefined without Redis. */
export function realtimeRedisKv(): SharedExpiryKv | undefined {
  const connection = realtimeRedis();
  if (!connection) {
    return undefined;
  }
  return {
    get: async (key) => (await connection).get(key),
    setWithTtl: async (key, value, ttlMs) => {
      await (await connection).set(key, value, "PX", ttlMs);
    },
    setIfAbsent: async (key, value, ttlMs) =>
      (await (await connection).set(key, value, "PX", ttlMs, "NX")) === "OK",
    delete: async (key) => {
      await (await connection).del(key);
    },
    countWithPrefix: async (prefix) => {
      const client = await connection;
      // Glob characters in the prefix would widen the match.
      const pattern = `${prefix.replace(/[\\*?[\]]/g, "\\$&")}*`;
      let cursor = "0";
      let count = 0;
      // A few hundred keys at most (one per node and provider).
      for (let round = 0; round < 50; round += 1) {
        const [next, keys] = await client.scan(
          cursor,
          "MATCH",
          pattern,
          "COUNT",
          200,
        );
        count += keys.length;
        cursor = next;
        if (cursor === "0") {
          break;
        }
      }
      return count;
    },
  };
}

export interface SharedExpiryStore {
  /** Epoch ms the key is valid until, or undefined when absent or expired. */
  until(
    key: string,
    now: number,
    onSharedReadFailure?: () => void,
  ): Promise<number | undefined>;
  /** Remember the key until `until` (ignored when already past). */
  record(key: string, until: number, now: number): Promise<void>;
  /** Forget the key on every node. */
  forget(key: string): Promise<void>;
  /**
   * Remember the key until `until` only if no node holds it yet: true for
   * the first claim, false while the key is held (SET NX).
   */
  claim(key: string, until: number, now: number): Promise<boolean>;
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
    async until(key, now, onSharedReadFailure) {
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
        onSharedReadFailure?.();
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
    async claim(key, until, now) {
      const shared = kv();
      if (shared) {
        try {
          const created = await shared.setIfAbsent(
            prefix + key,
            String(until),
            Math.max(1, until - now),
          );
          if (created) {
            remember(key, until);
          }
          return created;
        } catch {
          // Redis unreachable: this process is the best available witness.
        }
      }
      const localUntil = local.get(key);
      if (localUntil !== undefined && localUntil > now) {
        return false;
      }
      remember(key, until);
      return true;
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
