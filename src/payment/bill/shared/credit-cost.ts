import "server-only";

import { and, eq, inArray, isNull, like, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { remainingVendorCreditFromUsed } from "@/finance/document-balance";

import { paymentBills } from "../../db";
import { decimalToUnits, RESIDUAL_TEXT, unitsToAmount } from "../../settlement";
import {
  vendorCreditAllocations,
  vendorCreditNotes,
} from "../../vendor-credit/db";
import {
  VendorCreditAllocationKind,
  VendorCreditStatus,
} from "../../vendor-credit/enum";

interface BillCredit {
  billId: string;
  id: string;
  creditNoteNumber: string;
  status: (typeof vendorCreditNotes.$inferSelect)["status"];
  total: number;
  currency: string;
  originalBillId: string | null;
  allocated: number;
  refunded: number;
  remaining: number;
}

/** Read the note that corrects each bill and notes with credit applied to it. */
export async function readBillCreditNotes(
  billIds: string[],
): Promise<BillCredit[]> {
  if (!billIds.length) {
    return [];
  }
  const references = db
    .select({
      billId: sql<string>`${vendorCreditNotes.originalBillId}`.as(
        "reference_bill_id",
      ),
      creditId: sql<string>`${vendorCreditNotes.id}`.as("reference_credit_id"),
      companyId: sql<string>`${vendorCreditNotes.companyId}`.as(
        "reference_company_id",
      ),
    })
    .from(vendorCreditNotes)
    .where(inArray(vendorCreditNotes.originalBillId, billIds))
    .union(
      db
        .select({
          billId: sql<string>`${vendorCreditAllocations.billId}`,
          creditId: sql<string>`${vendorCreditAllocations.creditNoteId}`,
          companyId: sql<string>`${vendorCreditAllocations.companyId}`,
        })
        .from(paymentBills)
        .innerJoin(
          vendorCreditAllocations,
          and(
            eq(vendorCreditAllocations.companyId, paymentBills.companyId),
            eq(vendorCreditAllocations.billId, paymentBills.id),
          ),
        )
        .where(inArray(paymentBills.id, billIds)),
    )
    .as("bill_credit_references");
  return db
    .select({
      billId: paymentBills.id,
      id: vendorCreditNotes.id,
      creditNoteNumber: vendorCreditNotes.creditNoteNumber,
      status: vendorCreditNotes.status,
      total: vendorCreditNotes.total,
      currency: vendorCreditNotes.currency,
      originalBillId: vendorCreditNotes.originalBillId,
      remaining: remainingVendorCreditFromUsed(
        sql`sum(${vendorCreditAllocations.amount}) filter (
          where ${vendorCreditAllocations.reversedAt} is null
        )`,
      ).mapWith(Number),
      allocated:
        sql<number>`coalesce(sum(${vendorCreditAllocations.amount}) filter (
        where ${vendorCreditAllocations.billId} = ${paymentBills.id}
          and ${vendorCreditAllocations.kind} = ${VendorCreditAllocationKind.BILL}
          and ${vendorCreditAllocations.reversedAt} is null
          and ${vendorCreditNotes.status} = ${VendorCreditStatus.POSTED}
      ), 0)`.mapWith(Number),
      refunded:
        sql<number>`coalesce(sum(${vendorCreditAllocations.amount}) filter (
          where ${vendorCreditNotes.originalBillId} = ${paymentBills.id}
            and ${vendorCreditAllocations.kind} = ${VendorCreditAllocationKind.REFUND}
            and ${vendorCreditAllocations.reversedAt} is null
            and ${vendorCreditNotes.status} = ${VendorCreditStatus.POSTED}
        ), 0)`.mapWith(Number),
    })
    .from(references)
    .innerJoin(
      paymentBills,
      and(
        eq(paymentBills.id, references.billId),
        eq(paymentBills.companyId, references.companyId),
      ),
    )
    .innerJoin(
      vendorCreditNotes,
      and(
        eq(vendorCreditNotes.id, references.creditId),
        eq(vendorCreditNotes.companyId, paymentBills.companyId),
      ),
    )
    .leftJoin(
      vendorCreditAllocations,
      and(
        eq(vendorCreditAllocations.creditNoteId, vendorCreditNotes.id),
        eq(vendorCreditAllocations.companyId, paymentBills.companyId),
      ),
    )
    .groupBy(
      paymentBills.id,
      vendorCreditNotes.id,
      vendorCreditNotes.creditNoteNumber,
      vendorCreditNotes.status,
      vendorCreditNotes.total,
      vendorCreditNotes.currency,
      vendorCreditNotes.originalBillId,
    )
    .orderBy(vendorCreditNotes.issueDate);
}

export function billCreditAmounts(
  bill: { id: string; currency: string },
  notes: readonly BillCredit[],
): { costCreditUnits: number; refundedUnits: number } {
  let costCreditUnits = 0;
  let refundedUnits = 0;
  for (const note of notes) {
    if (
      note.billId !== bill.id ||
      note.status !== VendorCreditStatus.POSTED ||
      note.currency !== bill.currency
    ) {
      continue;
    }
    // A refund pays out the same credit. It must not reduce the cost twice.
    if (note.originalBillId === bill.id) {
      costCreditUnits += decimalToUnits(note.total);
    } else if (note.originalBillId === null) {
      costCreditUnits += decimalToUnits(note.allocated);
    }
    refundedUnits += decimalToUnits(note.refunded);
  }
  return { costCreditUnits, refundedUnits };
}

export async function readBillWriteOffUnits(
  billIds: string[],
  reader: Pick<typeof db, "select"> = db,
  kinds: readonly ("writeOff" | "discount")[] = ["writeOff", "discount"],
): Promise<Map<string, number>> {
  if (!billIds.length) {
    return new Map();
  }
  const rows = await reader
    .select({
      billId: paymentBills.id,
      amount: sql<string>`sum(${journalEntryLines.amount})`,
    })
    .from(paymentBills)
    .innerJoin(
      journalEntries,
      and(
        eq(journalEntries.companyId, paymentBills.companyId),
        eq(journalEntries.sourceId, paymentBills.id),
      ),
    )
    .innerJoin(
      journalEntryLines,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .where(
      and(
        inArray(paymentBills.id, billIds),
        eq(journalEntries.sourceType, JournalSourceType.AP_PAYMENT),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
        eq(journalEntryLines.currency, paymentBills.currency),
        eq(journalEntryLines.type, LineType.CREDIT),
        or(
          ...kinds.flatMap((kind) => [
            like(journalEntryLines.description, `${RESIDUAL_TEXT[kind]}%`),
            like(
              journalEntryLines.description,
              `${RESIDUAL_TEXT.vatCorrection}${RESIDUAL_TEXT[kind]}%`,
            ),
          ]),
        ),
      ),
    )
    .groupBy(paymentBills.id);
  return new Map(
    rows.map(({ billId, amount }) => [billId, decimalToUnits(amount)]),
  );
}

export function billActualCost(
  totalUnits: number,
  creditUnits: number,
  writeOffUnits: number,
): number {
  return unitsToAmount(totalUnits - creditUnits - writeOffUnits);
}
