import "server-only";

import { ipPoolKey } from "next-vibe/identity/lead/ip-key";
import { readProxyCallerAddress } from "next-vibe/logger/http-client-address";
import { serverSystemEnv } from "next-vibe/platforms/web/env";
import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

const WINDOW_MS = 10 * 60_000;
const LEAD_LIMIT = 5;
const SOURCE_LIMIT = 30;
const MAX_LOCAL_KEYS = 4096;
const KEY_PREFIX = "vibe:contact-intake:{public}";

// Reserve all applicable budgets in one command across the HA app nodes.
// A refusal consumes no further budget and does not extend either window.
const reserveQuota = `
local window = tonumber(ARGV[1])
local retry = 0
for i, key in ipairs(KEYS) do
  if tonumber(redis.call('GET', key) or '0') >= tonumber(ARGV[i + 1]) then
    retry = math.max(retry, 1, redis.call('PTTL', key))
  end
end
if retry > 0 then return retry end
for _, key in ipairs(KEYS) do
  if redis.call('INCR', key) == 1 then
    redis.call('PEXPIRE', key, window)
  end
end
return 0
`;

interface QuotaWindow {
  count: number;
  expiresAt: number;
}

interface QuotaScope {
  key: string;
  limit: number;
}

declare global {
  var __vibeContactIntakeWindows: Map<string, QuotaWindow> | undefined;
}

const retryMsSchema = z.number().int().min(0).max(WINDOW_MS);

function consumeLocalQuota(scopes: QuotaScope[]): number {
  const windows = (globalThis.__vibeContactIntakeWindows ??= new Map<
    string,
    QuotaWindow
  >());
  const now = Date.now();
  const active = scopes.map(({ key, limit }) => {
    const bucket = windows.get(key);
    return {
      key,
      limit,
      bucket: bucket && bucket.expiresAt > now ? bucket : undefined,
    };
  });
  const retryMs = Math.max(
    0,
    ...active.map(({ limit, bucket }) =>
      bucket && bucket.count >= limit ? bucket.expiresAt - now : 0,
    ),
  );
  if (retryMs > 0) {
    return retryMs;
  }
  for (const { key, bucket } of active) {
    windows.delete(key);
    windows.set(key, {
      count: (bucket?.count ?? 0) + 1,
      expiresAt: bucket?.expiresAt ?? now + WINDOW_MS,
    });
  }
  while (windows.size > MAX_LOCAL_KEYS) {
    const oldest = windows.keys().next().value;
    if (oldest !== undefined) {
      windows.delete(oldest);
    }
  }
  return 0;
}

/** Seconds until a public contact can retry, or zero when admitted. */
export async function consumePublicContactQuota(
  leadId: string,
  headers?: Headers,
): Promise<number> {
  const scopes = [{ key: `${KEY_PREFIX}:lead:${leadId}`, limit: LEAD_LIMIT }];
  // Match HTTP refusal admission: only the proxy's verified HA edge address
  // represents the caller. Other deployments and tools still have a lead quota.
  if (
    headers &&
    serverSystemEnv.HA_DB_ADMISSION &&
    !serverSystemEnv.VIBE_DISABLE_PROXY
  ) {
    const { ip, ipSource } = readProxyCallerAddress(headers);
    const source = ipSource === "ha-edge" ? ipPoolKey(ip) : null;
    if (source) {
      scopes.push({
        key: `${KEY_PREFIX}:source:${source}`,
        limit: SOURCE_LIMIT,
      });
    }
  }

  const connection = realtimeRedis();
  if (connection) {
    try {
      const retryMs = retryMsSchema.safeParse(
        await (
          await connection
        ).eval(
          reserveQuota,
          scopes.length,
          ...scopes.map(({ key }) => key),
          WINDOW_MS,
          ...scopes.map(({ limit }) => limit),
        ),
      );
      if (retryMs.success) {
        return Math.ceil(retryMs.data / 1000);
      }
    } catch {
      // The local quota keeps intake available when shared Redis is down.
    }
  }
  return Math.ceil(consumeLocalQuota(scopes) / 1000);
}
