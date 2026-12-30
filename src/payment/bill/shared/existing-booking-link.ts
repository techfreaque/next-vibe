/**
 * Evidence mode write: a supplier bill becomes the document of a bank payment
 * that is already booked to a cost or prepaid account. The bill turns PAID on
 * the payment's day and posts nothing (no second cost, no input VAT, no
 * reverse charge from the bill). The manual approve and the automatic linker
 * both write through here.
 */

import "server-only";

import { and, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type LedgerTransaction,
  ledgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { readBankBillOrigin } from "@/finance/bank/followup/bill-provenance";
import { supplierPaymentReceipt } from "@/finance/supplier-evidence/awaiting-bank";
import { mailboxTaxPending } from "@/finance/supplier-evidence/tax-pending";
import { DAYS_AFTER_INVOICE } from "@/finance/supplier-evidence/upload/bank-match";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { hasPostedBillDuplicate } from "./duplicates";
import {
  findExistingBankBookings,
  pairRepeatedReceipts,
} from "./existing-booking";
import {
  type ExistingBookingCandidate,
  type ExistingBookingLink,
  pickExistingBooking,
  readExistingBookingLink,
} from "./existing-booking-match";

/** Marks the bill PAID as the evidence of its booked bank payment. */
export async function attachBillToExistingBooking(
  tx: LedgerTransaction,
  billId: string,
  candidate: ExistingBookingCandidate,
  userId: string,
  replacedBankLineId?: string,
): Promise<ExistingBookingLink> {
  const link: ExistingBookingLink = {
    bankStatementLineId: candidate.lineId,
    journalEntryIds: candidate.journalEntries.map(({ id }) => id),
    bookedDate: candidate.bookedDate,
    amount: candidate.amount,
    currency: candidate.currency,
    linkedAt: new Date().toISOString(),
    linkedBy: userId,
    ...(replacedBankLineId ? { replacedBankLineId } : {}),
  };
  await tx
    .update(paymentBills)
    .set({
      status: BillStatus.PAID,
      paidAt: new Date(`${candidate.bookedDate}T00:00:00.000Z`),
      updatedAt: new Date(),
      metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify(
        {
          // The bank booking carries the gross cost; no input VAT and no
          // reverse charge come from this bill.
          inputVatDeductible: false,
          reverseCharge: null,
          settledByExistingBooking: link,
        },
      )}::jsonb`,
    })
    .where(eq(paymentBills.id, billId));
  return link;
}

export interface EvidenceLinkRun {
  checked: number;
  linked: number;
  /** Several equally good bank payments: a person picks one. */
  ambiguous: number;
  /** No booked bank payment yet (or it already carries another bill). */
  unmatched: number;
}

type Bill = typeof paymentBills.$inferSelect;

/** Unpaid, unposted and unlinked, with nothing left for a person to settle. */
function awaitsBankEvidence(bill: Bill): boolean {
  return (
    (bill.status === BillStatus.DRAFT || bill.status === BillStatus.RECEIVED) &&
    !bill.journalEntryId &&
    !mailboxTaxPending(bill.metadata) &&
    !readBankBillOrigin(bill) &&
    !readExistingBookingLink(bill.metadata)
  );
}

/**
 * Top-ups repeat: the same supplier charges the same amount several times a
 * day, so no single receipt has a unique payment. In order, they do. Reads
 * each such series that has an open receipt, or one linked to a payment made
 * before it, and pairs all of it again: a link that slipped to a neighbour's
 * payment moves back. Nothing is posted, the cost stays where the bank booked
 * it. Returns the open receipts it decided about.
 */
async function linkRepeatedReceipts(
  input: { companyId: string; actorId: string; logger: EndpointLogger },
  run: EvidenceLinkRun,
): Promise<Set<string>> {
  const vendorKey = sql<string>`coalesce(${paymentBills.vendorId}::text, ${paymentBills.metadata}->>'vendorId')`;
  const receipt = and(
    eq(paymentBills.companyId, input.companyId),
    isNull(paymentBills.journalEntryId),
    or(
      inArray(paymentBills.status, [BillStatus.DRAFT, BillStatus.RECEIVED]),
      and(
        eq(paymentBills.status, BillStatus.PAID),
        sql`${paymentBills.metadata} ? 'settledByExistingBooking'`,
      ),
    ),
    supplierPaymentReceipt(),
  );
  const unsettled = sql`(${paymentBills.status} <> ${BillStatus.PAID} or ${paymentBills.paidAt}::date < ${paymentBills.billDate}::date)`;
  const series = await db
    .select({
      vendor: vendorKey,
      currency: paymentBills.currency,
      total: paymentBills.total,
      since: sql<string>`(min(${paymentBills.billDate}) filter (where ${unsettled})::date - ${DAYS_AFTER_INVOICE}::int)::text`,
    })
    .from(paymentBills)
    .where(and(receipt, sql`${vendorKey} is not null`))
    .groupBy(vendorKey, paymentBills.currency, paymentBills.total)
    .having(sql`count(*) > 1 and bool_or(${unsettled})`);

  const decided = new Set<string>();
  for (const { vendor, currency, total, since } of series) {
    await ledgerTransaction<null>(async (tx) => {
      await lockLedgerCompany(tx, input.companyId);
      const rows = await tx
        .select()
        .from(paymentBills)
        .where(
          and(
            receipt,
            eq(vendorKey, vendor),
            eq(paymentBills.currency, currency),
            eq(paymentBills.total, total),
            gte(paymentBills.billDate, new Date(`${since}T00:00:00.000Z`)),
          ),
        )
        .orderBy(paymentBills.billDate, paymentBills.createdAt, paymentBills.id)
        .for("update");
      const bills: Bill[] = [];
      for (const bill of rows) {
        const link = readExistingBookingLink(bill.metadata);
        // A reviewed VAT decision belongs to the payment it was made for.
        const movable = link
          ? !link.vatReviews?.length
          : awaitsBankEvidence(bill) &&
            !(await hasPostedBillDuplicate(tx, bill.companyId, bill.id));
        if (movable) {
          bills.push(bill);
        }
      }
      if (bills.length < 2) {
        return success(null);
      }
      const pairs = await pairRepeatedReceipts(tx, bills);
      const used = new Set([...pairs.values()].map(({ lineId }) => lineId));
      // A linked receipt whose own payment is still missing would lose its
      // link: the series waits until that payment is imported.
      const incomplete = bills.some((bill) => {
        const link = readExistingBookingLink(bill.metadata);
        return link && !pairs.has(bill) && used.has(link.bankStatementLineId);
      });
      let moved = 0;
      for (const bill of bills) {
        const link = readExistingBookingLink(bill.metadata);
        const candidate = incomplete ? undefined : pairs.get(bill);
        if (!link) {
          decided.add(bill.id);
          run.checked++;
          run[candidate ? "linked" : incomplete ? "ambiguous" : "unmatched"]++;
        }
        if (candidate && candidate.lineId !== link?.bankStatementLineId) {
          await attachBillToExistingBooking(
            tx,
            bill.id,
            candidate,
            input.actorId,
            link?.bankStatementLineId,
          );
          moved += link ? 1 : 0;
        }
      }
      if (moved > 0) {
        input.logger.info("Supplier receipts put back in payment order", {
          companyId: input.companyId,
          vendorId: vendor,
          moved,
        });
      }
      return success(null);
    });
  }
  return decided;
}

/**
 * Links unpaid supplier bills that came with a supplier document (mailbox
 * receipt or supplier evidence) to their already booked bank payment, but
 * only when exactly one payment fits or a series of identical receipts pairs
 * up in order. Tax-pending mail bills, bills created
 * from a bank line and bills already posted or linked are left alone, and
 * nothing is ever approved or posted here: a bill without a unique booked
 * payment stays as it is for a person.
 */
export async function linkEvidenceBillsToBankBookings(input: {
  companyId: string;
  actorId: string;
  logger: EndpointLogger;
}): Promise<EvidenceLinkRun> {
  const run: EvidenceLinkRun = {
    checked: 0,
    linked: 0,
    ambiguous: 0,
    unmatched: 0,
  };
  const decided = await linkRepeatedReceipts(input, run);
  const bills = await db
    .select()
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, input.companyId),
        inArray(paymentBills.status, [BillStatus.DRAFT, BillStatus.RECEIVED]),
        isNull(paymentBills.journalEntryId),
        or(
          sql`${paymentBills.metadata} ? 'supplierEvidenceId'`,
          sql`${paymentBills.metadata} ? 'mailboxReviewId'`,
        ),
      ),
    )
    .orderBy(paymentBills.billDate, paymentBills.id);
  for (const candidateBill of bills) {
    if (decided.has(candidateBill.id) || !awaitsBankEvidence(candidateBill)) {
      continue;
    }
    run.checked++;
    // One short transaction per bill, under the ledger company lock every
    // AP, bank and supplier-evidence write takes, re-reading the bill.
    const outcome = await ledgerTransaction<"linked" | "choose" | "none">(
      async (tx) => {
        await lockLedgerCompany(tx, input.companyId);
        const [bill] = await tx
          .select()
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.id, candidateBill.id),
              eq(paymentBills.companyId, input.companyId),
            ),
          )
          .limit(1)
          .for("update");
        if (
          !bill ||
          !awaitsBankEvidence(bill) ||
          (await hasPostedBillDuplicate(tx, bill.companyId, bill.id))
        ) {
          return success("none");
        }
        const pick = pickExistingBooking(
          await findExistingBankBookings(tx, bill),
          undefined,
        );
        if (pick.kind === "choose") {
          return success("choose");
        }
        if (pick.kind !== "one") {
          return success("none");
        }
        await attachBillToExistingBooking(
          tx,
          bill.id,
          pick.candidate,
          input.actorId,
        );
        return success("linked");
      },
    );
    if (!outcome.success || outcome.data === "none") {
      run.unmatched++;
    } else if (outcome.data === "choose") {
      run.ambiguous++;
    } else {
      run.linked++;
    }
  }
  if (run.checked > 0) {
    input.logger.info("Supplier bills linked to their booked bank payments", {
      companyId: input.companyId,
      ...run,
    });
  }
  return run;
}
