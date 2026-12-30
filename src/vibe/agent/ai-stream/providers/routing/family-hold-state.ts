/**
 * Provider family holds shared by every process of this installation and kept
 * across restarts (platform_kv). Prod 2026-12-30: NanoGPT paused the OpenAI
 * models until the next day, and every restarted process sent one more refused
 * request, lost that turn's time and logged the pause again.
 */

import "server-only";

import { createHash } from "node:crypto";

import { inArray, like } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { platformKv } from "../../../cortex/db";
import { agentEnv, resolveWalletProviderApiKey } from "../../../env";
import {
  adoptProviderFamilyHold,
  PROVIDER_HOLD_EPISODE_MS,
  providerFamilyHoldEntries,
  providerFamilyHoldSchema,
} from "./route-stall-breaker";

const KEY_PREFIX = "provider-family-hold:";

/** The hold's key in memory and the hold. */
const sharedHoldSchema = z.tuple([z.string(), providerFamilyHoldSchema]);

/** A hold belongs to the provider account: a new API key starts without it. */
function accountPrefix(): string {
  const keys = [
    resolveWalletProviderApiKey("nanoGPT"),
    agentEnv.AIMLAPI_API_KEY,
  ].join(" ");
  const account = createHash("sha256").update(keys).digest("hex").slice(0, 12);
  return `${KEY_PREFIX}${account}:`;
}

function parseSharedHold(
  value: string,
): z.infer<typeof sharedHoldSchema> | undefined {
  try {
    return sharedHoldSchema.safeParse(JSON.parse(value)).data;
  } catch {
    return undefined;
  }
}

/** Take over the holds other processes recorded, then share our own. */
export async function syncProviderFamilyHolds(
  now: number = Date.now(),
): Promise<void> {
  const prefix = accountPrefix();
  const rows = await db
    .select({ key: platformKv.key, value: platformKv.value })
    .from(platformKv)
    .where(like(platformKv.key, `${KEY_PREFIX}%`));
  const sharedUntil = new Map<string, number>();
  const ended: string[] = [];
  for (const row of rows) {
    const shared = parseSharedHold(row.value);
    if (!shared || now - shared[1].until >= PROVIDER_HOLD_EPISODE_MS) {
      ended.push(row.key);
    } else if (row.key.startsWith(prefix)) {
      const [key, hold] = shared;
      sharedUntil.set(key, hold.until);
      adoptProviderFamilyHold(key, hold);
    }
  }
  for (const [key, hold] of providerFamilyHoldEntries(now)) {
    if ((sharedUntil.get(key) ?? 0) >= hold.until) {
      continue;
    }
    const value = JSON.stringify([key, hold]);
    const updatedAt = new Date(now);
    await db
      .insert(platformKv)
      // Postgres text takes no NUL, the separator of the key in memory.
      .values({
        key: `${prefix}${key.replaceAll("\u0000", "|")}`,
        value,
        updatedAt,
      })
      .onConflictDoUpdate({
        target: platformKv.key,
        set: { value, updatedAt },
      });
  }
  if (ended.length > 0) {
    await db.delete(platformKv).where(inArray(platformKv.key, ended));
  }
}
