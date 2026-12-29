/**
 * Evidence mode write: a supplier bill becomes the document of a bank payment
 * that is already booked to a cost or prepaid account. The bill turns PAID on
 * the payment's day and posts nothing (no second cost, no input VAT, no
 * reverse charge from the bill). The manual approve and the automatic linker
 * both write through here.
 */

import "server-only";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type LedgerTransaction,
  ledgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { readBankBillOrigin } from "@/finance/bank/followup/bill-provenance";
import { mailboxTaxPending } from "@/finance/supplier-evidence/tax-pending";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { hasPostedBillDuplicate } from "./duplicates";
import { findExistingBankBookings } from "./existing-booking";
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
): Promise<ExistingBookingLink> {
  const link: ExistingBookingLink = {
    bankStatementLineId: candidate.lineId,
    journalEntryIds: candidate.journalEntries.map(({ id }) => id),
    bookedDate: candidate.bookedDate,
    amount: candidate.amount,
    currency: candidate.currency,
    linkedAt: new Date().toISOString(),
    linkedBy: userId,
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

/**
 * Links unpaid supplier bills that came with a supplier document (mailbox
 * receipt or supplier evidence) to their already booked bank payment, but
 * only when exactly one payment fits. Tax-pending mail bills, bills created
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
  const bills = await db
    .select({ id: paymentBills.id, metadata: paymentBills.metadata })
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
    if (
      mailboxTaxPending(candidateBill.metadata) ||
      readBankBillOrigin(candidateBill) ||
      readExistingBookingLink(candidateBill.metadata)
    ) {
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
          (bill.status !== BillStatus.DRAFT &&
            bill.status !== BillStatus.RECEIVED) ||
          bill.journalEntryId ||
          mailboxTaxPending(bill.metadata) ||
          readBankBillOrigin(bill) ||
          readExistingBookingLink(bill.metadata) ||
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
