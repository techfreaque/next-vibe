import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { z } from "zod";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { JournalSourceType } from "@/chart-of-accounts/enum";
import { accountingDay } from "@/chart-of-accounts/shared/journal-validation";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { BillReversePaymentRepository } from "@/payment/bill/[billId]/reverse-payment/repository";
import { InvoiceReversePaymentRepository } from "@/payment/invoice/[invoiceId]/reverse-payment/repository";

import { bankStatementLines } from "../db";
import { BankFollowupRepository } from "../followup/repository";
import { scopedTranslation } from "../i18n";
import type { selectedBankSuggestionSchema } from "../shared/schemas";
import type { BankAutoMatchResponse } from "./definition";

type AcceptedMatch = z.infer<typeof selectedBankSuggestionSchema>;

/**
 * Take accepted suggestions back: every bank line is open again and a payment
 * the acceptance recorded is reversed on its own date, so invoice, bill and
 * books stand as before. One line that cannot be undone keeps all of them.
 */
export async function undoAcceptedMatches(
  tx: LedgerTransaction,
  params: {
    companyId: string;
    accountId: string;
    matches: readonly AcceptedMatch[];
    userId: string;
    locale: CountryLanguage;
  },
): Promise<ResponseType<BankAutoMatchResponse>> {
  const { companyId, accountId, userId, locale } = params;
  const { t } = scopedTranslation.scopedT(locale);
  const changed = (): ResponseType<BankAutoMatchResponse> =>
    fail({
      message: t("autoMatch.undoChanged"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  const reason = t("autoMatch.undoReason");
  let undoneCount = 0;

  for (const match of params.matches) {
    const [line] = await tx
      .select()
      .from(bankStatementLines)
      .where(
        and(
          eq(bankStatementLines.id, match.lineId),
          eq(bankStatementLines.companyId, companyId),
          eq(bankStatementLines.accountId, accountId),
        ),
      )
      .for("update");
    if (!line?.matchedJournalLineId || !line.matchedAt) {
      return changed();
    }
    const [entry] = await tx
      .select({
        id: journalEntries.id,
        date: journalEntries.date,
        sourceId: journalEntries.sourceId,
        sourceType: journalEntries.sourceType,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .where(
        and(
          eq(journalEntryLines.id, line.matchedJournalLineId),
          eq(journalEntries.companyId, companyId),
        ),
      );
    // The line may have been released and matched to something else since.
    const sameMatch =
      entry &&
      (match.targetType === "journal_line"
        ? line.matchedJournalLineId === match.targetId
        : entry.sourceId === match.targetId &&
          entry.sourceType ===
            (match.targetType === "invoice"
              ? JournalSourceType.AR_PAYMENT
              : JournalSourceType.AP_PAYMENT));
    if (!sameMatch) {
      return changed();
    }
    const [adjustment] = line.adjustmentJournalEntryId
      ? await tx
          .select({ date: journalEntries.date })
          .from(journalEntries)
          .where(eq(journalEntries.id, line.adjustmentJournalEntryId))
      : [];
    const released = await BankFollowupRepository.release(
      tx,
      line,
      {
        companyId,
        lineId: line.id,
        action: "release",
        expectedJournalLineId: line.matchedJournalLineId,
        expectedMatchedAt: line.matchedAt.toISOString(),
        reverseDate: (adjustment?.date ?? entry.date)
          .toISOString()
          .slice(0, 10),
        reason,
        confirm: true,
      },
      userId,
      locale,
    );
    if (!released.success) {
      return released;
    }
    if (match.targetType !== "journal_line") {
      const payment = {
        companyId,
        paymentEntryId: entry.id,
        reversalDate: accountingDay(entry.date),
        reason,
        userId,
        locale,
      };
      const reversed =
        match.targetType === "invoice"
          ? await InvoiceReversePaymentRepository.reverseInTransaction(tx, {
              ...payment,
              invoiceId: match.targetId,
            })
          : await BillReversePaymentRepository.reverseInTransaction(tx, {
              ...payment,
              billId: match.targetId,
            });
      if (!reversed.success) {
        return reversed;
      }
    }
    undoneCount += 1;
  }
  return success({
    preview: false,
    matchedCount: 0,
    invoiceMatches: 0,
    billMatches: 0,
    journalMatches: 0,
    skippedAmbiguous: 0,
    items: [],
    selectedAccountId: accountId,
    undoneCount,
  });
}
