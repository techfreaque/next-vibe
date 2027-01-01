/**
 * Supplier Credit Note Post Repository
 * Books the note in one balanced AP_CREDIT_NOTE entry, moves the average
 * cost of stock a goods price credit lands on, and, while the credited bill
 * is still open, sets min(note total, bill open) against it.
 */

import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { JournalSourceType } from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { scopedTranslation as approveCopy } from "@/payment/bill/[billId]/approve/i18n";
import { refuseBillInRun } from "@/payment/bill/payment-batch/check-payments";
import { tagPostedLines } from "@/payment/invoice/line/shared/accounting";
import { revalueStock } from "@/purchasing/order/three-way-match";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import {
  vendorCreditAllocations,
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "../../db";
import { VendorCreditAllocationKind, VendorCreditStatus } from "../../enum";
import { buildCreditNotePosting } from "../../posting";
import {
  billOpenUnits,
  failWith,
  readNoteState,
  refreshNoteTotals,
  syncBillSettlement,
  withNoteForWrite,
} from "../../shared";
import type { VendorCreditPostResponseOutput } from "./definition";

export class VendorCreditPostRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditPostResponseOutput>> {
    try {
      return await withNoteForWrite(
        creditNoteId,
        userId,
        logger,
        locale,
        async (tx, draft, functionalCurrency) => {
          if (
            draft.status !== VendorCreditStatus.DRAFT ||
            draft.journalEntryId
          ) {
            return failWith(
              locale,
              "errors.notDraft",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const totals = await refreshNoteTotals(tx, draft.id);
          const note = { ...draft, ...totals };
          const lines = await tx
            .select()
            .from(vendorCreditNoteLines)
            .where(eq(vendorCreditNoteLines.creditNoteId, note.id))
            .orderBy(
              asc(vendorCreditNoteLines.sortOrder),
              asc(vendorCreditNoteLines.id),
            );
          if (lines.length === 0 || note.total <= 0) {
            return failWith(
              locale,
              "errors.noLines",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }

          const [bill] = note.originalBillId
            ? await tx
                .select()
                .from(paymentBills)
                .where(
                  and(
                    eq(paymentBills.id, note.originalBillId),
                    eq(paymentBills.companyId, note.companyId),
                  ),
                )
                .limit(1)
                .for("update")
            : [];
          if (
            note.originalBillId &&
            (!bill ||
              (bill.status !== BillStatus.APPROVED &&
                bill.status !== BillStatus.PAID) ||
              bill.currency !== note.currency)
          ) {
            return failWith(
              locale,
              "errors.billNotCreditable",
              ErrorResponseTypes.CONFLICT,
            );
          }

          const { t: approveT } = approveCopy.scopedT(locale);
          const posting = await buildCreditNotePosting(
            tx,
            note,
            lines,
            bill ?? null,
            functionalCurrency,
            {
              reverseCharge: approveT("reverseCharge.title"),
              vat: "VAT receivable",
            },
          );
          if ("error" in posting) {
            return failWith(
              locale,
              posting.error,
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }

          const journalEntryId = await postJournalEntry(
            {
              companyId: note.companyId,
              date: note.issueDate,
              description: `AP credit note: ${note.supplierName} ${note.creditNoteNumber}`,
              sourceType: JournalSourceType.AP_CREDIT_NOTE,
              sourceId: note.id,
              postedByUserId: userId,
              lines: posting.lines,
              logger,
            },
            tx,
          );
          if (!journalEntryId) {
            return failWith(
              locale,
              "errors.posting",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }

          await tagPostedLines(tx, {
            companyId: note.companyId,
            journalEntryId,
            userId,
            tags: posting.dimensionTags,
          });

          // Average cost: the on-hand share of a goods price credit lowers
          // the unit cost, so stock value keeps matching Inventory.
          for (const revaluation of posting.revaluations) {
            await revalueStock(tx, revaluation.stock, revaluation.amount);
          }

          const now = new Date();
          await tx
            .update(vendorCreditNotes)
            .set({
              status: VendorCreditStatus.POSTED,
              journalEntryId,
              postedAt: now,
              updatedAt: now,
              metadata: sql`coalesce(${vendorCreditNotes.metadata}, '{}'::jsonb) || ${JSON.stringify(
                {
                  inputVatDeductible: posting.inputVatDeductible,
                  reverseCharge: posting.reverseCharge,
                  stockRevaluations: posting.revaluations.map(
                    ({ stock, amount }) => ({
                      amount,
                      levels: stock.map(({ warehouseId, productId }) => ({
                        warehouseId,
                        productId,
                      })),
                    }),
                  ),
                },
              )}::jsonb`,
            })
            .where(eq(vendorCreditNotes.id, note.id));

          let allocatedUnits = 0;
          if (bill && bill.status === BillStatus.APPROVED) {
            const openUnits = await billOpenUnits(tx, bill);
            // The bank already has the full amount: the credit stays for later.
            const atBank = await refuseBillInRun(
              tx,
              {
                id: bill.id,
                companyId: bill.companyId,
                openCents: Math.round(openUnits / 100),
              },
              locale,
              { onlyAtBank: true },
            );
            allocatedUnits = atBank
              ? 0
              : Math.min(
                  Math.round(note.total * 10_000),
                  Math.max(0, openUnits),
                );
            if (allocatedUnits > 0) {
              await tx.insert(vendorCreditAllocations).values({
                companyId: note.companyId,
                creditNoteId: note.id,
                kind: VendorCreditAllocationKind.BILL,
                billId: bill.id,
                amount: allocatedUnits / 10_000,
                allocatedAt: note.issueDate,
                createdByUserId: userId,
              });
              await syncBillSettlement(tx, bill.id, note.issueDate);
            }
          }

          logger.info("Supplier credit note posted", {
            creditNoteId: note.id,
            journalEntryId,
            allocatedToBill: allocatedUnits / 10_000,
          });
          return success({
            note: await readNoteState(tx, note.id),
            allocatedToBill: allocatedUnits / 10_000,
          });
        },
      );
    } catch (error) {
      logger.error("Failed to post supplier credit note", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
