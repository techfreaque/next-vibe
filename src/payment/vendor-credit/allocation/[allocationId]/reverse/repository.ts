/**
 * Supplier Credit Allocation Reverse Repository
 * A bill allocation is released and the bill reopens; a refund and the FX
 * settlement of a cross-rate bill allocation also get a reversing journal
 * entry. The credit is available again.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { vendorCreditAllocations } from "../../../db";
import { VendorCreditAllocationKind } from "../../../enum";
import {
  failWith,
  readNoteState,
  reverseEntry,
  syncBillSettlement,
  withNoteForWrite,
} from "../../../shared";
import type { VendorCreditAllocationReverseResponseOutput } from "./definition";

export class VendorCreditAllocationReverseRepository {
  static async run(
    allocationId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditAllocationReverseResponseOutput>> {
    try {
      const [observed] = await db
        .select({ creditNoteId: vendorCreditAllocations.creditNoteId })
        .from(vendorCreditAllocations)
        .where(eq(vendorCreditAllocations.id, allocationId))
        .limit(1);
      if (!observed) {
        return failWith(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      return await withNoteForWrite(
        observed.creditNoteId,
        userId,
        logger,
        locale,
        async (tx, note) => {
          const [allocation] = await tx
            .select()
            .from(vendorCreditAllocations)
            .where(
              and(
                eq(vendorCreditAllocations.id, allocationId),
                eq(vendorCreditAllocations.creditNoteId, note.id),
                eq(vendorCreditAllocations.companyId, note.companyId),
              ),
            )
            .limit(1)
            .for("update");
          if (!allocation) {
            return failWith(
              locale,
              "errors.notFound.description",
              ErrorResponseTypes.NOT_FOUND,
            );
          }
          if (allocation.reversedAt) {
            return failWith(
              locale,
              "errors.alreadyReversed",
              ErrorResponseTypes.CONFLICT,
            );
          }
          if (allocation.kind === VendorCreditAllocationKind.REFUND) {
            if (!allocation.journalEntryId) {
              return failWith(
                locale,
                "errors.originalPosting",
                ErrorResponseTypes.CONFLICT,
              );
            }
            const reversal = await reverseEntry(
              tx,
              note.companyId,
              allocation.journalEntryId,
              userId,
              `Reverse supplier refund ${note.creditNoteNumber}`,
            );
            if ("error" in reversal) {
              return failWith(
                locale,
                reversal.error,
                ErrorResponseTypes.CONFLICT,
              );
            }
          } else if (allocation.journalEntryId) {
            const reversal = await reverseEntry(
              tx,
              note.companyId,
              allocation.journalEntryId,
              userId,
              `Reverse FX settlement of supplier credit ${note.creditNoteNumber}`,
            );
            if ("error" in reversal) {
              return failWith(
                locale,
                reversal.error,
                ErrorResponseTypes.CONFLICT,
              );
            }
          }
          const now = new Date();
          await tx
            .update(vendorCreditAllocations)
            .set({ reversedAt: now, reversedByUserId: userId })
            .where(eq(vendorCreditAllocations.id, allocation.id));
          if (allocation.billId) {
            await syncBillSettlement(tx, allocation.billId, now);
          }
          logger.info("Supplier credit allocation reversed", {
            allocationId: allocation.id,
            creditNoteId: note.id,
            kind: allocation.kind,
          });
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error(
        "Failed to reverse supplier credit allocation",
        parseError(error),
      );
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
