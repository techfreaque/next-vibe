/**
 * Last logged plan-route state per provider, shared by every node and kept
 * across restarts (platform_kv). The in-process memory of quota-routes.ts
 * starts empty on each boot, so without this every deploy logged a "change"
 * from no state to the state the plan already had (prod 2026-12-14/15: five
 * "exhausted" warnings, previousState null, one per deploy and node).
 */

import "server-only";

import { eq, ne } from "drizzle-orm";
import { db } from "next-vibe/database";

import { platformKv } from "../../../cortex/db";

const QUOTA_ROUTE_STATE_KEY_PREFIX = "quota_route_state:";

export type QuotaRouteStateClaim =
  | { readonly changed: true; readonly previous: string | null }
  | { readonly changed: false };

/**
 * Record `state` as the provider's plan-route state. `changed` is true for
 * exactly one caller per real transition (the conditional upsert commits on
 * one node only), with the state recorded before it.
 */
export async function claimQuotaRouteState(
  apiProvider: string,
  state: string,
): Promise<QuotaRouteStateClaim> {
  const key = `${QUOTA_ROUTE_STATE_KEY_PREFIX}${apiProvider}`;
  const [row] = await db
    .select({ value: platformKv.value })
    .from(platformKv)
    .where(eq(platformKv.key, key));
  const previous = row?.value ?? null;
  if (previous === state) {
    return { changed: false };
  }
  const updatedAt = new Date();
  const [claimed] = await db
    .insert(platformKv)
    .values({ key, value: state, updatedAt })
    .onConflictDoUpdate({
      target: platformKv.key,
      set: { value: state, updatedAt },
      setWhere: ne(platformKv.value, state),
    })
    .returning({ key: platformKv.key });
  return claimed === undefined
    ? { changed: false }
    : { changed: true, previous };
}
