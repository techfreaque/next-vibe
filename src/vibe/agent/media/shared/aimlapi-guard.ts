/**
 * Per-account burst rate limits and strict-family content-policy refusal
 * cooldowns for AI/ML API-routed requests across chat, image, and video.
 *
 * Design principles:
 * - Never ban any user and never cap total usage.
 * - Smooth automated bursts per end-user (`safetyIdentifier`) with a short
 *   sliding window so scripted spikes return 429 + Retry-After before hitting
 *   AI/ML API.
 * - After repeated content-policy refusals on strict upstream families
 *   (`blackforestlabs`, `google`, `openai`), pause that end-user's requests to
 *   strict AI/ML API models for 15 minutes and steer them toward uncensored
 *   models instead of letting repeated refusals trip an account-wide provider
 *   closure. Uncensored / non-strict models are never affected.
 * - Shared across HA nodes via `realtimeRedis()` with a process-local fallback
 *   when Redis is absent or unreachable.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import {
  createSharedExpiryStore,
  realtimeRedis,
  realtimeRedisKv,
  type SharedExpiryKv,
} from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

export type AimlapiGuardSurface = "media" | "chat";

export interface AimlapiBurstRule {
  readonly maxRequests: number;
  readonly windowMs: number;
}

export const AIMLAPI_BURST_LIMITS: Readonly<
  Record<AimlapiGuardSurface, AimlapiBurstRule>
> = {
  media: { maxRequests: 12, windowMs: 60_000 },
  chat: { maxRequests: 20, windowMs: 60_000 },
};

/**
 * Number of content-policy refusals on strict AI/ML API model families within
 * `AIMLAPI_POLICY_WINDOW_MS` before a temporary cooldown starts for that user
 * on strict AI/ML API families only.
 */
export const AIMLAPI_POLICY_COOLDOWN_THRESHOLD = 3;
export const AIMLAPI_POLICY_WINDOW_MS = 15 * 60_000;
export const AIMLAPI_POLICY_COOLDOWN_MS = 15 * 60_000;

const MAX_LOCAL_BUCKETS = 4096;

const BURST_KEY_PREFIX = "aimlapi:burst:";
const POLICY_HITS_KEY_PREFIX = "aimlapi:policy-hits:";
const POLICY_COOLDOWN_KEY_PREFIX = "aimlapi:policy-cooldown:";

/**
 * Upstream model families on AI/ML API whose providers enforce strict content
 * policies and can close account-wide access after repeated violations.
 */
const STRICT_FAMILY_PREFIXES = [
  "google/",
  "openai/",
  "blackforestlabs/",
] as const;

export function isStrictAimlapiFamily(providerModel: string): boolean {
  const lower = providerModel.toLowerCase();
  return STRICT_FAMILY_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

const AIMLAPI_END_USER_BLOCK =
  /requests for this end user .{0,120}?are blocked until (\d{4}-\d{2}-\d{2}T[\d:.]+Z)/i;

/**
 * Parse AI/ML API's per-end-user HTTP 403 block expiry (`until` epoch ms).
 * Shared across image, video, and chat adapters.
 */
export function parseAimlapiEndUserBlockUntil(
  status: number | undefined,
  text: string,
): number | undefined {
  if (status !== 403 || !text) {
    return undefined;
  }
  const iso = AIMLAPI_END_USER_BLOCK.exec(text)?.[1];
  if (!iso) {
    return undefined;
  }
  const until = Date.parse(iso);
  return Number.isFinite(until) ? until : undefined;
}

// Atomic Redis sliding-window rate limit using Redis server time so all HA
// nodes share one clock. Returns 0 when allowed, or retryAfterSeconds >= 1.
const CONSUME_WINDOW_LUA = `
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
local window = tonumber(ARGV[1])
local key = KEYS[1]
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
if redis.call('ZCARD', key) >= tonumber(ARGV[2]) then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  return math.max(1, math.ceil((tonumber(oldest[2]) + window - now) / 1000))
end
redis.call('ZADD', key, now, ARGV[3])
redis.call('PEXPIRE', key, window)
return 0
`;

// Atomic Redis sliding-window counter: adds one event and returns the count
// inside the window.
const RECORD_HIT_LUA = `
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
local window = tonumber(ARGV[1])
local key = KEYS[1]
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
redis.call('ZADD', key, now, ARGV[2])
redis.call('PEXPIRE', key, window)
return redis.call('ZCARD', key)
`;

export interface AimlapiBurstResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}

export interface AimlapiGuardRedisEval {
  eval(
    script: string,
    numKeys: number,
    ...args: (string | number)[]
  ): Promise<number | string | null>;
}

export interface AimlapiGuard {
  /** Consume one burst slot for `safetyIdentifier` on `surface`. */
  consumeBurstLimit(
    safetyIdentifier: string,
    surface: AimlapiGuardSurface,
    now?: number,
  ): Promise<AimlapiBurstResult>;
  /**
   * Epoch ms until which `safetyIdentifier` is in a strict-family refusal
   * cooldown, or undefined when clear (always undefined for non-strict models).
   */
  policyCooldownUntil(
    safetyIdentifier: string,
    providerModel: string,
    now?: number,
  ): Promise<number | undefined>;
  /**
   * Record one content-policy refusal on `providerModel`. For strict families,
   * starts a temporary cooldown once `AIMLAPI_POLICY_COOLDOWN_THRESHOLD` hits
   * occur inside `AIMLAPI_POLICY_WINDOW_MS` and returns the cooldown expiry.
   */
  recordPolicyRefusal(
    safetyIdentifier: string,
    providerModel: string,
    now?: number,
  ): Promise<number | undefined>;
  /** Clear process-local state (for unit tests). */
  resetForTests(): void;
}

function pruneAndInsertLocal(
  buckets: Map<string, number[]>,
  key: string,
  now: number,
  windowMs: number,
  maxAllowed: number | null,
): { count: number; retryAfterSeconds: number } {
  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const recent = existing ? existing.filter((ts) => ts > cutoff) : [];
  if (maxAllowed !== null && recent.length >= maxAllowed) {
    buckets.set(key, recent);
    const oldest = recent[0] ?? now;
    return {
      count: recent.length,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((oldest + windowMs - now) / 1000),
      ),
    };
  }
  recent.push(now);
  buckets.delete(key);
  buckets.set(key, recent);
  if (buckets.size > MAX_LOCAL_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) {
      buckets.delete(oldestKey);
    }
  }
  return { count: recent.length, retryAfterSeconds: 0 };
}

export function createAimlapiGuard(deps?: {
  redis?: () => Promise<AimlapiGuardRedisEval> | undefined;
  kv?: () => SharedExpiryKv | undefined;
  burstLimits?: Readonly<Record<AimlapiGuardSurface, AimlapiBurstRule>>;
  policyThreshold?: number;
  policyWindowMs?: number;
  policyCooldownMs?: number;
}): AimlapiGuard {
  const getRedis =
    deps?.redis ??
    ((): Promise<AimlapiGuardRedisEval> | undefined => {
      const conn = realtimeRedis();
      if (!conn) {
        return undefined;
      }
      return conn.then((client) => ({
        eval: async (
          script: string,
          numKeys: number,
          ...args: (string | number)[]
        ): Promise<number | string | null> => {
          const raw = await client.eval(script, numKeys, ...args);
          if (typeof raw === "number" || typeof raw === "string") {
            return raw;
          }
          return null;
        },
      }));
    });
  const getKv = deps?.kv ?? realtimeRedisKv;
  const burstLimits = deps?.burstLimits ?? AIMLAPI_BURST_LIMITS;
  const policyThreshold =
    deps?.policyThreshold ?? AIMLAPI_POLICY_COOLDOWN_THRESHOLD;
  const policyWindowMs = deps?.policyWindowMs ?? AIMLAPI_POLICY_WINDOW_MS;
  const policyCooldownMs = deps?.policyCooldownMs ?? AIMLAPI_POLICY_COOLDOWN_MS;

  const localBurst = new Map<string, number[]>();
  const localPolicyHits = new Map<string, number[]>();
  let cooldownStore = createSharedExpiryStore(
    POLICY_COOLDOWN_KEY_PREFIX,
    getKv,
  );

  return {
    async consumeBurstLimit(safetyIdentifier, surface, now = Date.now()) {
      const rule = burstLimits[surface];
      const key = `${BURST_KEY_PREFIX}${surface}:${safetyIdentifier}`;
      const connection = getRedis();
      if (connection) {
        try {
          const parsed = z
            .number()
            .int()
            .nonnegative()
            .safeParse(
              await (
                await connection
              ).eval(
                CONSUME_WINDOW_LUA,
                1,
                key,
                rule.windowMs,
                rule.maxRequests,
                randomUUID(),
              ),
            );
          if (parsed.success) {
            return {
              allowed: parsed.data === 0,
              retryAfterSeconds: parsed.data,
            };
          }
        } catch {
          // Redis unreachable: fall back to process-local window.
        }
      }
      const local = pruneAndInsertLocal(
        localBurst,
        key,
        now,
        rule.windowMs,
        rule.maxRequests,
      );
      return {
        allowed: local.retryAfterSeconds === 0,
        retryAfterSeconds: local.retryAfterSeconds,
      };
    },

    async policyCooldownUntil(
      safetyIdentifier,
      providerModel,
      now = Date.now(),
    ) {
      if (!isStrictAimlapiFamily(providerModel)) {
        return undefined;
      }
      return await cooldownStore.until(safetyIdentifier, now);
    },

    async recordPolicyRefusal(
      safetyIdentifier,
      providerModel,
      now = Date.now(),
    ) {
      if (!isStrictAimlapiFamily(providerModel)) {
        return undefined;
      }
      const hitsKey = `${POLICY_HITS_KEY_PREFIX}${safetyIdentifier}`;
      let count: number | undefined;
      const connection = getRedis();
      if (connection) {
        try {
          const parsed = z
            .number()
            .int()
            .nonnegative()
            .safeParse(
              await (
                await connection
              ).eval(RECORD_HIT_LUA, 1, hitsKey, policyWindowMs, randomUUID()),
            );
          if (parsed.success) {
            count = parsed.data;
          }
        } catch {
          // Redis unreachable: count locally.
        }
      }
      if (count === undefined) {
        count = pruneAndInsertLocal(
          localPolicyHits,
          hitsKey,
          now,
          policyWindowMs,
          null,
        ).count;
      }
      if (count >= policyThreshold) {
        const until = now + policyCooldownMs;
        await cooldownStore.record(safetyIdentifier, until, now);
        return until;
      }
      return undefined;
    },

    resetForTests() {
      localBurst.clear();
      localPolicyHits.clear();
      cooldownStore = createSharedExpiryStore(
        POLICY_COOLDOWN_KEY_PREFIX,
        getKv,
      );
    },
  };
}

export const aimlapiGuard: AimlapiGuard = createAimlapiGuard();
