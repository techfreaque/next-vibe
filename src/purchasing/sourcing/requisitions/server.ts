import "server-only";

import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { contactPartners } from "@/contacts/db";

import { purchaseOrders } from "../../db";
import {
  purchaseRequisitionLines,
  purchaseRequisitions,
  purchaseRfqs,
} from "../db";
import type { RequisitionStatusValue } from "../enum";
import type { RequisitionHeader } from "../fields";

type Client = Pick<typeof db, "select">;

/** Requisition headers of a company, newest first (or the given ones). */
export async function loadRequisitionHeaders(
  client: Client,
  companyId: string,
  filter: {
    ids?: readonly string[];
    status?: RequisitionStatusValue;
    requestedByUserId?: string;
  } = {},
): Promise<RequisitionHeader[]> {
  const rows = await client
    .select({
      id: purchaseRequisitions.id,
      requisitionNumber: purchaseRequisitions.requisitionNumber,
      title: purchaseRequisitions.title,
      status: purchaseRequisitions.status,
      requestedBy: users.privateName,
      neededBy: purchaseRequisitions.neededBy,
      currency: purchaseRequisitions.currency,
      estimatedTotal: purchaseRequisitions.estimatedTotal,
      suggestedVendorName: contactPartners.name,
      purchaseOrderNumber: purchaseOrders.poNumber,
      createdAt: purchaseRequisitions.createdAt,
    })
    .from(purchaseRequisitions)
    .leftJoin(users, eq(users.id, purchaseRequisitions.requestedByUserId))
    .leftJoin(
      contactPartners,
      eq(contactPartners.id, purchaseRequisitions.suggestedVendorId),
    )
    .leftJoin(
      purchaseOrders,
      eq(purchaseOrders.id, purchaseRequisitions.purchaseOrderId),
    )
    .where(
      and(
        eq(purchaseRequisitions.companyId, companyId),
        filter.ids
          ? inArray(purchaseRequisitions.id, [...filter.ids])
          : undefined,
        filter.status
          ? eq(purchaseRequisitions.status, filter.status)
          : undefined,
        filter.requestedByUserId
          ? eq(purchaseRequisitions.requestedByUserId, filter.requestedByUserId)
          : undefined,
      ),
    )
    .orderBy(desc(purchaseRequisitions.createdAt))
    .limit(500);
  if (rows.length === 0) {
    return [];
  }
  const rfqs = await client
    .select({
      requisitionId: purchaseRfqs.requisitionId,
      rfqNumber: purchaseRfqs.rfqNumber,
    })
    .from(purchaseRfqs)
    .where(
      inArray(
        purchaseRfqs.requisitionId,
        rows.map((row) => row.id),
      ),
    )
    .orderBy(desc(purchaseRfqs.createdAt));
  const rfqByRequisition = new Map<string, string>();
  for (const rfq of rfqs) {
    if (rfq.requisitionId && !rfqByRequisition.has(rfq.requisitionId)) {
      rfqByRequisition.set(rfq.requisitionId, rfq.rfqNumber);
    }
  }
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    rfqNumber: rfqByRequisition.get(row.id) ?? null,
  }));
}

export async function loadRequisitionLines(
  client: Client,
  requisitionId: string,
): Promise<Array<typeof purchaseRequisitionLines.$inferSelect>> {
  return client
    .select()
    .from(purchaseRequisitionLines)
    .where(eq(purchaseRequisitionLines.requisitionId, requisitionId))
    .orderBy(asc(purchaseRequisitionLines.sortOrder));
}

export type RequisitionRow = typeof purchaseRequisitions.$inferSelect;

export async function findRequisition(
  client: Client,
  requisitionId: string,
  lock: boolean,
): Promise<RequisitionRow | null> {
  const query = client
    .select()
    .from(purchaseRequisitions)
    .where(eq(purchaseRequisitions.id, requisitionId))
    .limit(1);
  const [row] = lock ? await query.for("update") : await query;
  return row ?? null;
}
