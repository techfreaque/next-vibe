import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { publicCapSpenders } from "./db";

/** publicCapSpenders.kind of buyers' free credits (key = UTC hour "00"-"23"). */
export const BUYERS_SPENDER_KIND = "buyers";

/** Free credits buyers used on the UTC day of `now`, beside the shared pool. */
export async function readBuyersSpend(
  reader: Pick<typeof db, "select">,
  now: Date,
): Promise<number> {
  const [row] = await reader
    .select({
      spend: sql<number>`coalesce(sum(${publicCapSpenders.spend}), 0)::float8`,
    })
    .from(publicCapSpenders)
    .where(
      and(
        eq(publicCapSpenders.day, now.toISOString().slice(0, 10)),
        eq(publicCapSpenders.kind, BUYERS_SPENDER_KIND),
      ),
    );
  return row?.spend ?? 0;
}
