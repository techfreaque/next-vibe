import "server-only";

import { and, eq } from "drizzle-orm";

import { bankStatementLines } from "@/finance/bank/db";
import { hasMatchedBankJournalEntry } from "@/finance/bank/matching/reversal-guard";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { isParkedCreditSpent } from "@/payment/invoice/[invoiceId]/apply-advance/advances";
import { posOrders, posSessions, posTerminals } from "@/pos/db";

import { journalEntries, type JournalEntry } from "../../../db";
import { JournalSourceType } from "../../../enum";
import type { LedgerTransaction } from "../../../shared/ledger-write";

const moduleOwnedSources = new Set<string>([
  JournalSourceType.OPENING_BALANCE,
  JournalSourceType.AP_CREDIT_NOTE,
  JournalSourceType.AP_CREDIT_REFUND,
  JournalSourceType.EXPENSE_REPORT,
  JournalSourceType.EXPENSE_REIMBURSEMENT,
  JournalSourceType.SALES_DELIVERY,
  JournalSourceType.STOCK_MOVEMENT,
  JournalSourceType.POS_CASH_DIFFERENCE,
  JournalSourceType.INTERCOMPANY,
]);

export async function hasManagedJournalDocument(
  tx: LedgerTransaction,
  entry: JournalEntry,
): Promise<boolean> {
  if (await hasMatchedBankJournalEntry(tx, entry.companyId, entry.id)) {
    return true;
  }
  if (entry.sourceType === JournalSourceType.REVENUE_RECOGNITION) {
    return true;
  }
  if (entry.sourceType === JournalSourceType.MANUAL) {
    return false;
  }
  // Entries whose subledger lives in another module (opening import, supplier
  // credit notes and refunds, expense reports and reimbursements, stock and
  // deliveries, POS cash counts). Reversing them here would leave that
  // module's documents and quantities as if still booked: they are reversed
  // through their own module, which keeps both sides in step.
  if (moduleOwnedSources.has(entry.sourceType)) {
    return true;
  }

  let sourceId = entry.sourceId;
  if (!sourceId && entry.reversalOfId) {
    const [original] = await tx
      .select({ sourceId: journalEntries.sourceId })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.id, entry.reversalOfId),
          eq(journalEntries.companyId, entry.companyId),
          eq(journalEntries.sourceType, entry.sourceType),
        ),
      );
    sourceId = original?.sourceId ?? null;
  }
  if (!sourceId) {
    return false;
  }

  switch (entry.sourceType) {
    case JournalSourceType.AR_INVOICE:
    case JournalSourceType.AR_PAYMENT: {
      const [invoice] = await tx
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.id, sourceId),
            eq(paymentInvoices.companyId, entry.companyId),
          ),
        );
      return !!invoice;
    }
    case JournalSourceType.AR_REFUND: {
      // A refund booked by mistake is undone here. Credit the customer already
      // spent on another invoice has to be released there first.
      return isParkedCreditSpent(tx, { ...entry, sourceId });
    }
    case JournalSourceType.AP_BILL:
    case JournalSourceType.AP_PAYMENT: {
      const [bill] = await tx
        .select({ id: paymentBills.id })
        .from(paymentBills)
        .where(
          and(
            eq(paymentBills.id, sourceId),
            eq(paymentBills.companyId, entry.companyId),
          ),
        );
      return !!bill;
    }
    case JournalSourceType.POS_ORDER: {
      const [order] = await tx
        .select({ id: posOrders.id })
        .from(posOrders)
        .innerJoin(posSessions, eq(posOrders.sessionId, posSessions.id))
        .innerJoin(posTerminals, eq(posSessions.terminalId, posTerminals.id))
        .where(
          and(
            eq(posOrders.id, sourceId),
            eq(posTerminals.companyId, entry.companyId),
          ),
        );
      return !!order;
    }
    case JournalSourceType.BANK_RECONCILIATION: {
      const [statement] = await tx
        .select({ id: bankStatementLines.id })
        .from(bankStatementLines)
        .where(
          and(
            eq(bankStatementLines.id, sourceId),
            eq(bankStatementLines.companyId, entry.companyId),
          ),
        );
      return !!statement;
    }
    default:
      return false;
  }
}
