/**
 * Supplier Credit Note Allocate Repository
 * Matches remaining credit to an open bill of the same supplier and
 * currency. No journal entry: payables already went down at posting.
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { toUnits } from "@/payment/settlement";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import { vendorCreditAllocations } from "../../db";
import { VendorCreditAllocationKind, VendorCreditStatus } from "../../enum";
import {
  billOpenUnits,
  failWith,
  noteRemainingUnits,
  readNoteState,
  sameSupplier,
  syncBillSettlement,
  withNoteForWrite,
} from "../../shared";
import type {
  VendorCreditAllocateRequestOutput,
  VendorCreditAllocateResponseOutput,
} from "./definition";

export class VendorCreditAllocateRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    data: VendorCreditAllocateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditAllocateResponseOutput>> {
    try {
      const units = toUnits(data.amount);
      if (units === null || units <= 0 || units % 100 !== 0) {
        return failWith(
          locale,
          "errors.amountInvalid",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      return await withNoteForWrite(
        creditNoteId,
        userId,
        logger,
        locale,
        async (tx, note) => {
          if (note.status !== VendorCreditStatus.POSTED) {
            return failWith(
              locale,
              "errors.notPosted",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const [bill] = await tx
            .select()
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.id, data.billId),
                eq(paymentBills.companyId, note.companyId),
              ),
            )
            .limit(1)
            .for("update");
          if (!bill) {
            return failWith(
              locale,
              "errors.billNotOpen",
              ErrorResponseTypes.NOT_FOUND,
            );
          }
          if (!sameSupplier(note, bill)) {
            return failWith(
              locale,
              "errors.vendorMismatch",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          if (bill.currency !== note.currency) {
            return failWith(
              locale,
              "errors.currencyMismatch",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          const openUnits =
            bill.status === BillStatus.APPROVED
              ? await billOpenUnits(tx, bill)
              : 0;
          if (openUnits <= 0) {
            return failWith(
              locale,
              "errors.billNotOpen",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const remainingUnits = await noteRemainingUnits(tx, note);
          if (units > remainingUnits || units > openUnits) {
            return failWith(
              locale,
              "errors.amountTooHigh",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }

          const now = new Date();
          await tx.insert(vendorCreditAllocations).values({
            companyId: note.companyId,
            creditNoteId: note.id,
            kind: VendorCreditAllocationKind.BILL,
            billId: bill.id,
            amount: units / 10_000,
            allocatedAt: now,
            createdByUserId: userId,
          });
          const billStatus =
            (await syncBillSettlement(tx, bill.id, now)) ?? bill.status;
          logger.info("Supplier credit used on bill", {
            creditNoteId: note.id,
            billId: bill.id,
            amount: units / 10_000,
          });
          return success({
            note: await readNoteState(tx, note.id),
            billStatus,
            billOpenAmount: (openUnits - units) / 10_000,
          });
        },
      );
    } catch (error) {
      logger.error("Failed to allocate supplier credit", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
