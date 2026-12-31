/**
 * Checkout drafts
 *
 * One-time checkouts (Stripe payment mode, NOWPayments) store an unnumbered
 * DRAFT `payment_invoices` row: its callback token lets the success redirect
 * find the purchase. It is never a sales document. Its lifecycle:
 *
 * - paid: the accounting posting PROMOTES this row into the numbered company
 *   invoice (SalesAccountingRepository), so no second row competes with it;
 * - never paid: it becomes VOID once the checkout is closed (Stripe
 *   `checkout.session.expired`, the hourly expire-pending task, an admin
 *   cancel of a NOWPayments invoice);
 * - drafts left from before promotion existed are voided by
 *   `applyCheckoutDraftCleanup` (dry run first via the accounting backfill
 *   runner): a paid one points at its numbered invoice (`supersededBy`).
 */

import "server-only";

import { and, eq, inArray, isNull, lt, type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { paymentAccountingPostings } from "../../accounting/db";
import { paymentInvoices, paymentTransactions } from "../../db";
import { InvoiceStatus, PaymentStatus } from "../../enum";

type Writer = Pick<typeof db, "select" | "update">;
type Reader = Pick<typeof db, "select">;

/** A failed checkout can still be paid on a later attempt until it expires */
const ABANDON_AFTER_MS = 24 * 60 * 60 * 1000;

const CLOSED_CHECKOUT_STATUSES = [
  PaymentStatus.EXPIRED,
  PaymentStatus.FAILED,
  PaymentStatus.CANCELED,
] as const;

export const CheckoutDraftVoidReason = {
  SUPERSEDED: "supersededByAccountingInvoice",
  ABANDONED: "abandonedCheckout",
} as const;
export type CheckoutDraftVoidReasonValue =
  (typeof CheckoutDraftVoidReason)[keyof typeof CheckoutDraftVoidReason];

const openDraft = and(
  eq(paymentInvoices.status, InvoiceStatus.DRAFT),
  isNull(paymentInvoices.invoiceNumber),
  isNull(paymentInvoices.companyId),
);

/** The open checkout draft of a checkout session / provider invoice id */
export async function findCheckoutDraftForUpdate(
  tx: Pick<typeof db, "select">,
  checkoutId: string,
  userId: string | null,
): Promise<typeof paymentInvoices.$inferSelect | undefined> {
  const [draft] = await tx
    .select()
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.providerInvoiceId, checkoutId),
        userId === null ? sql`false` : eq(paymentInvoices.userId, userId),
        openDraft,
      ),
    )
    .limit(1)
    .for("update");
  return draft;
}

function voidedMetadata(
  reason: CheckoutDraftVoidReasonValue,
  now: Date,
  supersededBy?: string,
): SQL {
  return sql`COALESCE(${paymentInvoices.metadata}, '{}'::jsonb) || ${JSON.stringify(
    {
      voidedAt: now.toISOString(),
      voidReason: reason,
      ...(supersededBy ? { supersededBy } : {}),
    },
  )}::jsonb`;
}

/** Void the open drafts of every checkout closed without payment and opened before `openedBefore` */
export async function voidDraftsOfClosedCheckouts(
  writer: Writer,
  openedBefore: Date,
  now: Date,
): Promise<string[]> {
  const closed = await writer
    .select({ checkoutId: paymentTransactions.providerSessionId })
    .from(paymentInvoices)
    .innerJoin(
      paymentTransactions,
      and(
        eq(
          paymentTransactions.providerSessionId,
          paymentInvoices.providerInvoiceId,
        ),
        eq(paymentTransactions.userId, paymentInvoices.userId),
      ),
    )
    .where(
      and(
        openDraft,
        inArray(paymentTransactions.status, [...CLOSED_CHECKOUT_STATUSES]),
        lt(paymentTransactions.createdAt, openedBefore),
      ),
    );
  return voidAbandonedCheckoutDrafts(
    writer,
    closed.flatMap(({ checkoutId }) => (checkoutId ? [checkoutId] : [])),
    now,
  );
}

/** Void the open drafts of closed checkouts; returns the voided row ids */
export async function voidAbandonedCheckoutDrafts(
  writer: Writer,
  checkoutIds: readonly string[],
  now: Date = new Date(),
): Promise<string[]> {
  if (checkoutIds.length === 0) {
    return [];
  }
  const rows = await writer
    .update(paymentInvoices)
    .set({
      status: InvoiceStatus.VOID,
      metadata: voidedMetadata(CheckoutDraftVoidReason.ABANDONED, now),
      updatedAt: now,
    })
    .where(
      and(
        inArray(paymentInvoices.providerInvoiceId, [...checkoutIds]),
        openDraft,
      ),
    )
    .returning({ id: paymentInvoices.id });
  return rows.map((row) => row.id);
}

export interface CheckoutDraftCleanupPlan {
  /** Paid checkout drafts whose payment already has a numbered invoice */
  superseded: Array<{ draftId: string; invoiceId: string; createdAt: Date }>;
  /** Drafts of checkouts that closed without payment */
  abandoned: Array<{ draftId: string; createdAt: Date }>;
  /** Left alone: the checkout may still be paid */
  open: number;
  /** Left alone: paid, but the sale is not posted yet (no invoice to point at) */
  paidNotInvoiced: number;
}

/** Classify every open checkout draft; read-only */
export async function planCheckoutDraftCleanup(
  reader: Reader,
  now: Date = new Date(),
): Promise<CheckoutDraftCleanupPlan> {
  const rows = await reader
    .select({
      draftId: paymentInvoices.id,
      createdAt: paymentInvoices.createdAt,
      transactionStatus: paymentTransactions.status,
      invoiceId: sql<string | null>`(
        select ${paymentAccountingPostings.invoiceId}
        from ${paymentAccountingPostings}
        where ${paymentAccountingPostings.transactionId} = ${paymentTransactions.id}
          and ${paymentAccountingPostings.sourceKind} = 'sale'
          and ${paymentAccountingPostings.invoiceId} is not null
        limit 1
      )`,
    })
    .from(paymentInvoices)
    .leftJoin(
      paymentTransactions,
      and(
        eq(
          paymentTransactions.providerSessionId,
          paymentInvoices.providerInvoiceId,
        ),
        eq(paymentTransactions.userId, paymentInvoices.userId),
      ),
    )
    .where(openDraft)
    .orderBy(paymentInvoices.createdAt, paymentInvoices.id);

  const plan: CheckoutDraftCleanupPlan = {
    superseded: [],
    abandoned: [],
    open: 0,
    paidNotInvoiced: 0,
  };
  const cutoff = now.getTime() - ABANDON_AFTER_MS;
  for (const row of rows) {
    if (row.invoiceId) {
      plan.superseded.push({
        draftId: row.draftId,
        invoiceId: row.invoiceId,
        createdAt: row.createdAt,
      });
      continue;
    }
    const status = row.transactionStatus;
    if (
      status === PaymentStatus.SUCCEEDED ||
      status === PaymentStatus.REFUNDED
    ) {
      plan.paidNotInvoiced++;
      continue;
    }
    const closed =
      status === null ||
      CLOSED_CHECKOUT_STATUSES.some((value) => value === status);
    if (closed && row.createdAt.getTime() < cutoff) {
      plan.abandoned.push({ draftId: row.draftId, createdAt: row.createdAt });
      continue;
    }
    plan.open++;
  }
  return plan;
}

/** Apply a plan from planCheckoutDraftCleanup; each row is voided at most once */
export async function applyCheckoutDraftCleanup(
  writer: Writer,
  plan: Pick<CheckoutDraftCleanupPlan, "superseded" | "abandoned">,
  now: Date = new Date(),
): Promise<{ superseded: number; abandoned: number }> {
  let superseded = 0;
  for (const row of plan.superseded) {
    const updated = await writer
      .update(paymentInvoices)
      .set({
        status: InvoiceStatus.VOID,
        metadata: voidedMetadata(
          CheckoutDraftVoidReason.SUPERSEDED,
          now,
          row.invoiceId,
        ),
        updatedAt: now,
      })
      .where(and(eq(paymentInvoices.id, row.draftId), openDraft))
      .returning({ id: paymentInvoices.id });
    superseded += updated.length;
  }
  const abandonedIds = plan.abandoned.map((row) => row.draftId);
  const abandoned = abandonedIds.length
    ? await writer
        .update(paymentInvoices)
        .set({
          status: InvoiceStatus.VOID,
          metadata: voidedMetadata(CheckoutDraftVoidReason.ABANDONED, now),
          updatedAt: now,
        })
        .where(
          and(
            inArray(paymentInvoices.id, abandonedIds),
            openDraft,
            lt(
              paymentInvoices.createdAt,
              new Date(now.getTime() - ABANDON_AFTER_MS),
            ),
          ),
        )
        .returning({ id: paymentInvoices.id })
    : [];
  return { superseded, abandoned: abandoned.length };
}
