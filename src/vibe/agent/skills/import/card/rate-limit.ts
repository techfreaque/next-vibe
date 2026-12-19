import "server-only";

import { randomUUID } from "node:crypto";

import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

import { consumeImportRateLimit } from "../repository";

const MAX_ATTEMPTS = 60;
const WINDOW_MS = 10 * 60 * 1000;

// Redis time and one atomic update give both HA app nodes the same window.
const consumeWindow = `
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

export async function consumeCardImportRateLimit(
  userId: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number } | null> {
  const key = `vibe:skill-card-import:user:${userId}`;
  // The app's shared Redis client (realtime/shared-expiry-store.ts).
  const connection = realtimeRedis();
  if (!connection) {
    return consumeImportRateLimit(key, Date.now(), MAX_ATTEMPTS);
  }
  let retryAfterSeconds;
  try {
    retryAfterSeconds = z
      .number()
      .int()
      .nonnegative()
      .safeParse(
        await (
          await connection
        ).eval(consumeWindow, 1, key, WINDOW_MS, MAX_ATTEMPTS, randomUUID()),
      );
  } catch {
    // Redis unreachable: this node still limits the attempts it sees.
    return consumeImportRateLimit(key, Date.now(), MAX_ATTEMPTS);
  }
  return retryAfterSeconds.success
    ? {
        allowed: retryAfterSeconds.data === 0,
        retryAfterSeconds: retryAfterSeconds.data,
      }
    : null;
}
