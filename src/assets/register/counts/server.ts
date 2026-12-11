import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { hrDepartments } from "@/hr/db";

import { fixedAssetCountLines, fixedAssetCounts } from "../db";
import type { AssetCountResultDB, AssetCountStatusDB } from "../enum";
import { type CountTallies, tallyResults } from "./fields";

type Client = Pick<typeof db, "select">;

export interface CountHeader {
  id: string;
  countNumber: string;
  countDate: string;
  status: (typeof AssetCountStatusDB)[number];
  scopeLocation: string | null;
  scopeDepartment: string | null;
  tallies: CountTallies;
}

/** Count headers of a company (newest first), or the given counts only. */
export async function loadCountHeaders(
  client: Client,
  companyId: string,
  countIds?: readonly string[],
): Promise<CountHeader[]> {
  const counts = await client
    .select({
      id: fixedAssetCounts.id,
      countNumber: fixedAssetCounts.countNumber,
      countDate: fixedAssetCounts.countDate,
      status: fixedAssetCounts.status,
      scopeLocation: fixedAssetCounts.scopeLocation,
      scopeDepartment: hrDepartments.name,
    })
    .from(fixedAssetCounts)
    .leftJoin(
      hrDepartments,
      eq(hrDepartments.id, fixedAssetCounts.scopeDepartmentId),
    )
    .where(
      and(
        eq(fixedAssetCounts.companyId, companyId),
        countIds ? inArray(fixedAssetCounts.id, [...countIds]) : undefined,
      ),
    )
    .orderBy(
      desc(fixedAssetCounts.countDate),
      desc(fixedAssetCounts.createdAt),
    );
  if (counts.length === 0) {
    return [];
  }
  const lines = await client
    .select({
      countId: fixedAssetCountLines.countId,
      result: fixedAssetCountLines.result,
    })
    .from(fixedAssetCountLines)
    .where(
      inArray(
        fixedAssetCountLines.countId,
        counts.map((count) => count.id),
      ),
    );
  const byCount = new Map<string, (typeof AssetCountResultDB)[number][]>();
  for (const line of lines) {
    const list = byCount.get(line.countId) ?? [];
    list.push(line.result);
    byCount.set(line.countId, list);
  }
  return counts.map((count) => ({
    ...count,
    tallies: tallyResults(byCount.get(count.id) ?? []),
  }));
}

export type CountRow = typeof fixedAssetCounts.$inferSelect;

/** The count row (locked for update inside a write transaction). */
export async function findCount(
  client: Client,
  countId: string,
  lock: boolean,
): Promise<CountRow | null> {
  const query = client
    .select()
    .from(fixedAssetCounts)
    .where(eq(fixedAssetCounts.id, countId))
    .limit(1);
  const [row] = lock ? await query.for("update") : await query;
  return row ?? null;
}
