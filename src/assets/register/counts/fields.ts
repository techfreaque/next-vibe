/**
 * Shapes shared by the asset count endpoints. Client-safe.
 */

import { z } from "zod";

import { EXAMPLE_COUNT_ID } from "../definition-shared";
import {
  AssetCountResult,
  AssetCountResultDB,
  AssetCountStatus,
  AssetCountStatusDB,
} from "../enum";

export const countTalliesSchema = z.object({
  expected: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  found: z.number().int().nonnegative(),
  moved: z.number().int().nonnegative(),
  damaged: z.number().int().nonnegative(),
  missing: z.number().int().nonnegative(),
  unregistered: z.number().int().nonnegative(),
});
export type CountTallies = z.infer<typeof countTalliesSchema>;

export const countHeaderSchema = z.object({
  id: z.uuid(),
  countNumber: z.string(),
  countDate: z.string(),
  status: z.enum(AssetCountStatusDB),
  scopeLocation: z.string().nullable(),
  scopeDepartment: z.string().nullable(),
  tallies: countTalliesSchema,
});

export const countLineSchema = z.object({
  id: z.uuid(),
  assetId: z.uuid().nullable(),
  inventoryNumber: z.string().nullable(),
  description: z.string(),
  expectedLocation: z.string().nullable(),
  expectedResponsible: z.string().nullable(),
  bookCost: z.string().nullable(),
  currency: z.string().nullable(),
  result: z.enum(AssetCountResultDB),
  observedLocation: z.string().nullable(),
  note: z.string().nullable(),
  countedAt: z.string().nullable(),
});

export const EXAMPLE_TALLIES: CountTallies = {
  expected: 12,
  pending: 0,
  found: 10,
  moved: 1,
  damaged: 0,
  missing: 1,
  unregistered: 1,
};

export const EXAMPLE_COUNT_HEADER = {
  id: EXAMPLE_COUNT_ID,
  countNumber: "AC-2026-001",
  countDate: "2026-12-31",
  status: AssetCountStatus.OPEN,
  scopeLocation: null,
  scopeDepartment: null,
  tallies: EXAMPLE_TALLIES,
};

export const EXAMPLE_COUNT_LINE_RESULT = AssetCountResult.FOUND;

/** Tallies from a list of line results. */
export function tallyResults(
  results: readonly (typeof AssetCountResultDB)[number][],
): CountTallies {
  const tallies: CountTallies = {
    expected: 0,
    pending: 0,
    found: 0,
    moved: 0,
    damaged: 0,
    missing: 0,
    unregistered: 0,
  };
  for (const result of results) {
    if (result !== AssetCountResult.UNREGISTERED) {
      tallies.expected += 1;
    }
    switch (result) {
      case AssetCountResult.PENDING:
        tallies.pending += 1;
        break;
      case AssetCountResult.FOUND:
        tallies.found += 1;
        break;
      case AssetCountResult.MOVED:
        tallies.moved += 1;
        break;
      case AssetCountResult.DAMAGED:
        tallies.damaged += 1;
        break;
      case AssetCountResult.MISSING:
        tallies.missing += 1;
        break;
      case AssetCountResult.UNREGISTERED:
        tallies.unregistered += 1;
        break;
    }
  }
  return tallies;
}
