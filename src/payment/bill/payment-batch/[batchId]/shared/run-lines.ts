/** Keeps the lines of an open run in step with what its bills still owe. */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";

import { todayIso } from "../../../payment-plan/shared/load-plan";
import { loadBillDiscounts } from "../../../shared/discount";
import { type PaymentBatch, paymentBatches, paymentBatchItems } from "../../db";
import { OPEN_PAYMENT_RUN_STATUSES } from "../../enum";
import { bankPayDay, type PaymentProblemKind } from "../../problems";
import { amountToCents, formatCentsDecimal } from "../../sepa-pain001";
import { announcePaymentRun, settlePaymentRunNotices } from "./approvers";
import {
  type CheckedRun,
  checkRun,
  itemDiscount,
  payableToday,
} from "./check-run";

/** A changed run has to be looked at again. */
export const NO_DECISION = {
  approvedByUserId: null,
  approvedAt: null,
  approvalNote: null,
};

type RunChanges = Pick<
  typeof paymentBatches.$inferInsert,
  "itemCount" | "controlSum"
> &
  Partial<typeof NO_DECISION> & { status: "DRAFT" | "PENDING_APPROVAL" };

const LEAVES: readonly PaymentProblemKind[] = [
  "paid",
  "alreadyPaid",
  "notApproved",
];

/**
 * Writes today's amounts into the lines and takes out the bills that leave.
 * Null when no bill would be left; then nothing is written.
 */
export async function updateRunLines(
  tx: LedgerTransaction,
  run: PaymentBatch,
  { items, bills, problems }: CheckedRun,
  /** Only settled bills move; accounts and the rest wait for a person. */
  settledOnly = false,
): Promise<RunChanges | null> {
  const payDay = bankPayDay(run.requestedExecutionDate, todayIso());
  const discounts = await loadBillDiscounts(
    tx,
    run.companyId,
    items.flatMap((item) => (itemDiscount(item) ? [item.billId] : [])),
    bills,
  );
  const leaves = settledOnly ? LEAVES.slice(0, 1) : LEAVES;
  const kept = items.flatMap((item) => {
    const bill = bills.get(item.billId);
    if (
      !bill ||
      problems.get(item.billId)?.some(({ kind }) => leaves.includes(kind))
    ) {
      return [];
    }
    const { iban, bic } = bill.bankDetails;
    const isNewAccount = !settledOnly && iban && iban !== item.creditorIban;
    return [
      {
        id: item.id,
        supplierName: bill.supplierName,
        openCents: bill.openCents,
        ...(settledOnly && !paysTooMuch(item, bill.openCents)
          ? {
              amountCents: amountToCents(item.amount),
              discount: itemDiscount(item),
            }
          : payableToday(
              item,
              bill.openCents,
              discounts.get(item.billId) ?? null,
              payDay,
            )),
        account: isNewAccount ? { creditorIban: iban, creditorBic: bic } : {},
      },
    ];
  });
  if (kept.length === 0) {
    return null;
  }
  const keptIds = new Set(kept.map(({ id }) => id));
  const left = items.flatMap(({ id }) => (keptIds.has(id) ? [] : [id]));
  if (left.length > 0) {
    await tx
      .delete(paymentBatchItems)
      .where(inArray(paymentBatchItems.id, left));
  }
  for (const line of kept) {
    await tx
      .update(paymentBatchItems)
      .set({
        supplierName: line.supplierName,
        amount: formatCentsDecimal(line.amountCents),
        billOpenAmountAtPrep: formatCentsDecimal(line.openCents),
        discountAmount:
          line.discount && formatCentsDecimal(line.discount.cents),
        discountUntil: line.discount?.until ?? null,
        ...line.account,
      })
      .where(eq(paymentBatchItems.id, line.id));
  }
  return {
    ...(run.status === "DRAFT"
      ? { status: "DRAFT" }
      : { status: "PENDING_APPROVAL", ...NO_DECISION }),
    itemCount: kept.length,
    controlSum: formatCentsDecimal(
      kept.reduce((sum, { amountCents }) => sum + amountCents, 0),
    ),
  };
}

/** A line and its discount together settle more than the bill still owes. */
function paysTooMuch(
  item: Parameters<typeof itemDiscount>[0] & { amount: string },
  openCents: number,
): boolean {
  return (
    amountToCents(item.amount) + (itemDiscount(item)?.cents ?? 0) > openCents
  );
}

/**
 * Called after a bill was settled outside its run, by a credit note, an offset,
 * an advance or the bank. Every open run pays only what is still open, an
 * approved one is approved again, and one with nothing left is cancelled.
 * Until this ran, approval and bank file refuse the run, so a failure here
 * never pays twice and never undoes the settlement.
 */
export async function followSettledBills(
  companyId: string,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const changed = await db.transaction(async (tx) => {
      await lockLedgerCompany(tx, companyId);
      const runs = await tx
        .select()
        .from(paymentBatches)
        .where(
          and(
            eq(paymentBatches.companyId, companyId),
            inArray(paymentBatches.status, [...OPEN_PAYMENT_RUN_STATUSES]),
          ),
        )
        .for("update");
      const saved: PaymentBatch[] = [];
      for (const run of runs) {
        const today = await checkRun(tx, run);
        const isSettled = today.items.some((item) =>
          paysTooMuch(item, today.bills.get(item.billId)?.openCents ?? 0),
        );
        if (!isSettled) {
          continue;
        }
        const changes = await updateRunLines(tx, run, today, true);
        const [updated] = await tx
          .update(paymentBatches)
          .set({
            ...(changes ?? { status: "CANCELLED" }),
            revision: run.revision + 1,
            updatedAt: new Date(),
          })
          .where(eq(paymentBatches.id, run.id))
          .returning();
        if (updated) {
          saved.push(updated);
        }
      }
      return saved;
    });
    for (const run of changed) {
      logger.info("Payment run follows its settled bills", {
        batchId: run.id,
        batchNumber: run.batchNumber,
        status: run.status,
        revision: run.revision,
      });
      await settlePaymentRunNotices(run.id, logger);
      if (run.status === "PENDING_APPROVAL") {
        await announcePaymentRun(
          run,
          run.preparedByUserId,
          run.revision,
          logger,
        );
      }
    }
  } catch (error) {
    logger.error(
      "Failed to bring the payment runs up to date",
      parseError(error),
      { companyId },
    );
  }
}
