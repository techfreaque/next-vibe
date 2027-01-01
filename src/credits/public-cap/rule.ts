import "server-only";

import { db } from "next-vibe/database";

import type { PublicCapPacing } from "./constants";
import { publicFreeTierDailyCap } from "./db";

type PublicCapRule = NonNullable<PublicCapPacing["rule"]>;

const TTL_MS = 30_000;
let cached: { rule: PublicCapRule; until: number } | undefined;

/**
 * Which rule set of the shared pool counts, for code outside the gate. The gate
 * reads its own locked row. A switch reaches every process within TTL_MS.
 */
export async function readPublicCapRule(): Promise<PublicCapRule> {
  if (cached && cached.until > Date.now()) {
    return cached.rule;
  }
  const [row] = await db
    .select({ pacing: publicFreeTierDailyCap.pacing })
    .from(publicFreeTierDailyCap)
    .limit(1);
  const rule = row?.pacing.rule ?? "plan";
  cached = { rule, until: Date.now() + TTL_MS };
  return rule;
}

/** After a change of the setting, and in tests. */
export function forgetPublicCapRule(): void {
  cached = undefined;
}
