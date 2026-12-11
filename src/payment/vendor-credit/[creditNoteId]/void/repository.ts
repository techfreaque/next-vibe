/**
 * Supplier Credit Note Void Repository
 * A draft is simply voided. A posted note needs every allocation and refund
 * reversed first; its posting then gets a reversing entry and any average
 * cost change it made to stock is undone.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import { findOpenPeriod } from "@/chart-of-accounts/shared/ledger-write";

import { vendorCreditAllocations, vendorCreditNotes } from "../../db";
import { VendorCreditStatus } from "../../enum";
import { undoStockRevaluations } from "../../posting";
import {
  failWith,
  readNoteState,
  reverseEntry,
  withNoteForWrite,
} from "../../shared";
import type { VendorCreditVoidResponseOutput } from "./definition";

export class VendorCreditVoidRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditVoidResponseOutput>> {
    try {
      return await withNoteForWrite(
        creditNoteId,
        userId,
        logger,
        locale,
        async (tx, note) => {
          if (note.status === VendorCreditStatus.VOIDED) {
            return failWith(
              locale,
              "errors.alreadyVoided",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const [live] = await tx
            .select({ id: vendorCreditAllocations.id })
            .from(vendorCreditAllocations)
            .where(
              and(
                eq(vendorCreditAllocations.creditNoteId, note.id),
                isNull(vendorCreditAllocations.reversedAt),
              ),
            )
            .limit(1);
          if (live) {
            return failWith(
              locale,
              "errors.liveAllocations",
              ErrorResponseTypes.CONFLICT,
            );
          }
          if (note.status === VendorCreditStatus.POSTED) {
            if (!note.journalEntryId) {
              return failWith(
                locale,
                "errors.originalPosting",
                ErrorResponseTypes.CONFLICT,
              );
            }
            // The note's VAT was declared in its own period. Once that period
            // is closed, voiding would change a filed return retroactively and
            // leave the void period's VAT without a document: correct it with
            // a new document instead.
            const [posting] = await tx
              .select({ date: journalEntries.date })
              .from(journalEntries)
              .where(
                and(
                  eq(journalEntries.id, note.journalEntryId),
                  eq(journalEntries.companyId, note.companyId),
                ),
              )
              .limit(1);
            if (
              !posting ||
              !(await findOpenPeriod(tx, note.companyId, posting.date))
            ) {
              return failWith(
                locale,
                "errors.voidClosedPeriod",
                ErrorResponseTypes.CONFLICT,
              );
            }
            const reversal = await reverseEntry(
              tx,
              note.companyId,
              note.journalEntryId,
              userId,
              `Void supplier credit note ${note.creditNoteNumber}`,
            );
            if ("error" in reversal) {
              return failWith(
                locale,
                reversal.error,
                ErrorResponseTypes.CONFLICT,
              );
            }
            await undoStockRevaluations(tx, note.metadata);
          }
          const now = new Date();
          await tx
            .update(vendorCreditNotes)
            .set({
              status: VendorCreditStatus.VOIDED,
              voidedAt: now,
              updatedAt: now,
            })
            .where(eq(vendorCreditNotes.id, note.id));
          logger.info("Supplier credit note voided", { creditNoteId: note.id });
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error("Failed to void supplier credit note", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
