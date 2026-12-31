/**
 * The invoice knows whether an order is paid. This moves the order on once,
 * whoever looks first: the task or the customer who comes back from paying.
 */

import "server-only";

import { and, eq, lt } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { type CloudOrder, vibewerkCloudOrders } from "../db";
import { CloudOrderStatus } from "../enum";
import { sendCustomerMail } from "./mail";
import { sendTeamMail } from "./team-mail";

/** An order that nobody paid online gives its name back after this time. */
export const UNPAID_ORDER_DAYS = 14;
const DAY_MS = 86_400_000;

async function moveToPaid(
  orderId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  const now = new Date();
  const [order] = await db
    .update(vibewerkCloudOrders)
    .set({ status: CloudOrderStatus.PAID, paidAt: now, updatedAt: now })
    .where(
      and(
        eq(vibewerkCloudOrders.id, orderId),
        eq(vibewerkCloudOrders.status, CloudOrderStatus.AWAITING_PAYMENT),
      ),
    )
    .returning();
  if (!order) {
    return false;
  }
  await Promise.all([
    sendTeamMail("paid", order, logger),
    sendCustomerMail({ kind: "paid" }, order, logger),
  ]);
  return true;
}

/** Moves every order whose invoice is paid. Returns how many. */
export async function advancePaidOrders(
  logger: EndpointLogger,
  userId?: string,
): Promise<number> {
  const paid = await db
    .select({ id: vibewerkCloudOrders.id })
    .from(vibewerkCloudOrders)
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, vibewerkCloudOrders.invoiceId),
    )
    .where(
      and(
        eq(vibewerkCloudOrders.status, CloudOrderStatus.AWAITING_PAYMENT),
        eq(paymentInvoices.status, InvoiceStatus.PAID),
        userId ? eq(vibewerkCloudOrders.userId, userId) : undefined,
      ),
    );
  let moved = 0;
  for (const { id } of paid) {
    if (await moveToPaid(id, logger)) {
      moved += 1;
    }
  }
  return moved;
}

/**
 * Ends online orders whose invoice is still a draft. Any money on it, also a
 * part of the sum, would have issued it. An issued invoice is never touched here: that is a debt, and ours to settle.
 */
export async function endUnpaidOrders(): Promise<number> {
  const now = new Date();
  const before = new Date(now.getTime() - UNPAID_ORDER_DAYS * DAY_MS);
  const candidates = await db
    .select({
      id: vibewerkCloudOrders.id,
      invoiceId: vibewerkCloudOrders.invoiceId,
    })
    .from(vibewerkCloudOrders)
    .where(
      and(
        eq(vibewerkCloudOrders.status, CloudOrderStatus.AWAITING_PAYMENT),
        lt(vibewerkCloudOrders.createdAt, before),
      ),
    );
  let ended = 0;
  for (const { id, invoiceId } of candidates) {
    if (invoiceId && (await endUnpaidOrder(id, invoiceId, now))) {
      ended += 1;
    }
  }
  return ended;
}

/** Voids the unpaid draft and ends the order, both or neither. */
export async function endUnpaidOrder(
  orderId: CloudOrder["id"],
  invoiceId: string,
  now = new Date(),
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const voided = await tx
      .update(paymentInvoices)
      .set({ status: InvoiceStatus.VOID, updatedAt: now })
      .where(
        and(
          eq(paymentInvoices.id, invoiceId),
          eq(paymentInvoices.status, InvoiceStatus.DRAFT),
        ),
      )
      .returning({ id: paymentInvoices.id });
    if (voided.length === 0) {
      return false;
    }
    await tx
      .update(vibewerkCloudOrders)
      .set({ status: CloudOrderStatus.ENDED, endedAt: now, updatedAt: now })
      .where(eq(vibewerkCloudOrders.id, orderId));
    return true;
  });
}
