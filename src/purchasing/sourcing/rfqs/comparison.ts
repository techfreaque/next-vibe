import "server-only";

import type { db } from "next-vibe/database";
import type { z } from "zod";

import type { rankingSchema } from "../fields";
import { loadVendorPerformance } from "../performance";
import {
  centsToDecimal,
  compareQuotes,
  type CompareWeights,
  lineAmountCents,
} from "../scoring";
import { scoreRulesFor, todayIso } from "../server";
import { loadRfqLines, loadRfqVendors, type RfqRow } from "./server";

type Client = Pick<typeof db, "select">;

export interface Comparison {
  weights: CompareWeights;
  rankings: Array<z.infer<typeof rankingSchema>>;
  lines: Array<{
    rfqLineId: string;
    description: string;
    quantity: string;
    unit: string | null;
    bestVendorName: string | null;
    bestUnitPrice: string | null;
    bestAmount: string | null;
  }>;
  recommendedVendorId: string | null;
}

/** One year back from today, for the supplier performance part of the score. */
function performanceWindow(today: string): { from: string; to: string } {
  const from = new Date(`${today}T00:00:00.000Z`);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  return { from: from.toISOString().slice(0, 10), to: today };
}

/**
 * Weighted comparison of the quotes on one RFQ. Weights default to the
 * company's scoring rules; `override` replaces them for this view only.
 */
export async function buildComparison(
  client: Client,
  rfq: RfqRow,
  override?: Partial<CompareWeights>,
): Promise<Comparison> {
  const today = todayIso();
  const [{ rules }, lines, vendors] = await Promise.all([
    scoreRulesFor(client, rfq.companyId),
    loadRfqLines(client, rfq.id),
    loadRfqVendors(client, rfq.id),
  ]);
  const weights: CompareWeights = {
    price: override?.price ?? rules.quotePriceWeight,
    leadTime: override?.leadTime ?? rules.quoteLeadTimeWeight,
    performance: override?.performance ?? rules.quotePerformanceWeight,
  };
  const performance =
    vendors.length > 0 && weights.performance > 0
      ? await loadVendorPerformance(
          client,
          rfq.companyId,
          { ...performanceWindow(today), today },
          rules,
          vendors.map((vendor) => vendor.vendorId),
        )
      : { vendors: [], series: [] };
  const scoreByVendor = new Map(
    performance.vendors.map((row) => [row.vendorId, row.score]),
  );
  const { rankings, bestPriceByLine } = compareQuotes(
    lines.map((line) => ({ id: line.id, quantity: line.quantity })),
    vendors.map((vendor) => ({
      vendorId: vendor.vendorId,
      status: vendor.status,
      leadTimeDays: vendor.leadTimeDays,
      validUntil: vendor.validUntil,
      prices: vendor.prices,
      performanceScore: scoreByVendor.get(vendor.vendorId) ?? null,
    })),
    weights,
    today,
  );
  const vendorById = new Map(
    vendors.map((vendor) => [vendor.vendorId, vendor]),
  );
  return {
    weights,
    rankings: rankings.map((ranking) => ({
      vendorId: ranking.vendorId,
      vendorName: vendorById.get(ranking.vendorId)?.vendorName ?? "",
      total: centsToDecimal(ranking.totalCents),
      quotedLines: ranking.quotedLines,
      complete: ranking.complete,
      expired: ranking.expired,
      leadTimeDays: vendorById.get(ranking.vendorId)?.leadTimeDays ?? null,
      priceScore: ranking.priceScore,
      leadTimeScore: ranking.leadTimeScore,
      performanceScore: ranking.performanceScore,
      weightedScore: ranking.weightedScore,
      rank: ranking.rank,
    })),
    lines: lines.map((line) => {
      const bestVendorId = bestPriceByLine.get(line.id);
      const best = bestVendorId ? vendorById.get(bestVendorId) : undefined;
      const price = best?.prices.get(line.id) ?? null;
      return {
        rfqLineId: line.id,
        description: line.description,
        quantity: line.quantity,
        unit: line.unit,
        bestVendorName: best?.vendorName ?? null,
        bestUnitPrice: price,
        bestAmount:
          price === null
            ? null
            : centsToDecimal(lineAmountCents(line.quantity, price)),
      };
    }),
    recommendedVendorId:
      rankings.find((ranking) => ranking.rank === 1)?.vendorId ?? null,
  };
}
