import "server-only";

import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "@/contacts/db";

import { purchaseOrders } from "../../db";
import {
  purchaseRequisitions,
  purchaseRfqLines,
  purchaseRfqQuoteLines,
  purchaseRfqs,
  purchaseRfqVendors,
} from "../db";
import { RfqStatus, type RfqStatusValue, RfqVendorStatus } from "../enum";
import type { RfqHeader } from "../fields";
import { nextRfqNumber, type SourcingTransaction } from "../server";

type Client = Pick<typeof db, "select">;

export interface RfqLineInput {
  productId: string | null;
  description: string;
  quantity: string;
  unit: string | null;
}

/** New open RFQ with its lines and invited suppliers (vendors must be checked). */
export async function insertRfq(
  tx: SourcingTransaction,
  input: {
    companyId: string;
    title: string;
    currency: string;
    responseDue: string | null;
    notes: string | null;
    requisitionId: string | null;
    userId: string;
    lines: readonly RfqLineInput[];
    vendorIds: readonly string[];
  },
): Promise<{ id: string; rfqNumber: string } | null> {
  const rfqNumber = await nextRfqNumber(tx, input.companyId);
  const [rfq] = await tx
    .insert(purchaseRfqs)
    .values({
      companyId: input.companyId,
      rfqNumber,
      title: input.title,
      currency: input.currency,
      responseDue: input.responseDue,
      notes: input.notes,
      requisitionId: input.requisitionId,
      status: RfqStatus.OPEN,
      createdByUserId: input.userId,
    })
    .returning({ id: purchaseRfqs.id });
  if (!rfq) {
    return null;
  }
  await tx.insert(purchaseRfqLines).values(
    input.lines.map((line, index) => ({
      rfqId: rfq.id,
      productId: line.productId,
      description: line.description,
      quantity: line.quantity,
      unit: line.unit,
      sortOrder: index,
    })),
  );
  const vendorIds = [...new Set(input.vendorIds)];
  if (vendorIds.length > 0) {
    await tx.insert(purchaseRfqVendors).values(
      vendorIds.map((vendorId) => ({
        rfqId: rfq.id,
        companyId: input.companyId,
        vendorId,
      })),
    );
  }
  return { id: rfq.id, rfqNumber };
}

/** RFQ headers of a company, newest first. */
export async function loadRfqHeaders(
  client: Client,
  companyId: string,
  filter: { status?: RfqStatusValue; ids?: readonly string[] } = {},
): Promise<RfqHeader[]> {
  const rows = await client
    .select({
      id: purchaseRfqs.id,
      rfqNumber: purchaseRfqs.rfqNumber,
      title: purchaseRfqs.title,
      status: purchaseRfqs.status,
      currency: purchaseRfqs.currency,
      responseDue: purchaseRfqs.responseDue,
      awardedVendorName: contactPartners.name,
      purchaseOrderNumber: purchaseOrders.poNumber,
      requisitionNumber: purchaseRequisitions.requisitionNumber,
    })
    .from(purchaseRfqs)
    .leftJoin(
      contactPartners,
      eq(contactPartners.id, purchaseRfqs.awardedVendorId),
    )
    .leftJoin(
      purchaseOrders,
      eq(purchaseOrders.id, purchaseRfqs.purchaseOrderId),
    )
    .leftJoin(
      purchaseRequisitions,
      eq(purchaseRequisitions.id, purchaseRfqs.requisitionId),
    )
    .where(
      and(
        eq(purchaseRfqs.companyId, companyId),
        filter.status ? eq(purchaseRfqs.status, filter.status) : undefined,
        filter.ids ? inArray(purchaseRfqs.id, [...filter.ids]) : undefined,
      ),
    )
    .orderBy(desc(purchaseRfqs.createdAt))
    .limit(500);
  if (rows.length === 0) {
    return [];
  }
  const counts = await client
    .select({
      rfqId: purchaseRfqVendors.rfqId,
      invited: count(),
      quoted:
        sql<number>`count(*) filter (where ${purchaseRfqVendors.status} = ${RfqVendorStatus.QUOTED})`.mapWith(
          Number,
        ),
    })
    .from(purchaseRfqVendors)
    .where(
      inArray(
        purchaseRfqVendors.rfqId,
        rows.map((row) => row.id),
      ),
    )
    .groupBy(purchaseRfqVendors.rfqId);
  const byRfq = new Map(counts.map((row) => [row.rfqId, row]));
  return rows.map((row) => ({
    ...row,
    invited: byRfq.get(row.id)?.invited ?? 0,
    quoted: byRfq.get(row.id)?.quoted ?? 0,
  }));
}

export type RfqRow = typeof purchaseRfqs.$inferSelect;

export async function findRfq(
  client: Client,
  rfqId: string,
  lock: boolean,
): Promise<RfqRow | null> {
  const query = client
    .select()
    .from(purchaseRfqs)
    .where(eq(purchaseRfqs.id, rfqId))
    .limit(1);
  const [row] = lock ? await query.for("update") : await query;
  return row ?? null;
}

export async function loadRfqLines(
  client: Client,
  rfqId: string,
): Promise<Array<typeof purchaseRfqLines.$inferSelect>> {
  return client
    .select()
    .from(purchaseRfqLines)
    .where(eq(purchaseRfqLines.rfqId, rfqId))
    .orderBy(asc(purchaseRfqLines.sortOrder));
}

export interface RfqVendorWithPrices {
  id: string;
  vendorId: string;
  vendorName: string;
  status: (typeof purchaseRfqVendors.$inferSelect)["status"];
  respondedAt: Date | null;
  validUntil: string | null;
  leadTimeDays: number | null;
  quoteTotal: string | null;
  revision: number;
  notes: string | null;
  prices: Map<string, string>;
}

export async function loadRfqVendors(
  client: Client,
  rfqId: string,
): Promise<RfqVendorWithPrices[]> {
  const vendors = await client
    .select({
      id: purchaseRfqVendors.id,
      vendorId: purchaseRfqVendors.vendorId,
      vendorName: contactPartners.name,
      status: purchaseRfqVendors.status,
      respondedAt: purchaseRfqVendors.respondedAt,
      validUntil: purchaseRfqVendors.validUntil,
      leadTimeDays: purchaseRfqVendors.leadTimeDays,
      quoteTotal: purchaseRfqVendors.quoteTotal,
      revision: purchaseRfqVendors.revision,
      notes: purchaseRfqVendors.notes,
    })
    .from(purchaseRfqVendors)
    .innerJoin(
      contactPartners,
      eq(contactPartners.id, purchaseRfqVendors.vendorId),
    )
    .where(eq(purchaseRfqVendors.rfqId, rfqId))
    .orderBy(asc(purchaseRfqVendors.invitedAt), asc(contactPartners.name));
  if (vendors.length === 0) {
    return [];
  }
  const prices = await client
    .select({
      rfqVendorId: purchaseRfqQuoteLines.rfqVendorId,
      rfqLineId: purchaseRfqQuoteLines.rfqLineId,
      unitPrice: purchaseRfqQuoteLines.unitPrice,
    })
    .from(purchaseRfqQuoteLines)
    .where(
      inArray(
        purchaseRfqQuoteLines.rfqVendorId,
        vendors.map((vendor) => vendor.id),
      ),
    );
  return vendors.map((vendor) => ({
    ...vendor,
    prices: new Map(
      prices
        .filter((price) => price.rfqVendorId === vendor.id)
        .map((price) => [price.rfqLineId, price.unitPrice]),
    ),
  }));
}
