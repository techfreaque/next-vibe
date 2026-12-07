/**
 * Default unit price of a purchase order line: the vendor's price for the
 * product in the order currency, valid today, at the highest minimum
 * quantity the line reaches.
 */

import "server-only";

import type { db } from "next-vibe/database";

import { calendarDay, tierForQuantity } from "./pick";
import { loadPriceCandidates } from "./shared";

export async function vendorPriceForLine(
  client: Pick<typeof db, "select">,
  line: {
    companyId: string;
    vendorId: string;
    productId: string;
    currency: string;
    quantity: number;
  },
  today: string = calendarDay(new Date()),
): Promise<number | undefined> {
  const candidates = await loadPriceCandidates(
    client,
    line.companyId,
    [line.productId],
    line.vendorId,
  );
  return tierForQuantity(
    candidates.filter((candidate) => candidate.currency === line.currency),
    line.quantity,
    today,
  )?.price;
}
