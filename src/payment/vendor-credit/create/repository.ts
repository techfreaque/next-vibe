/**
 * Supplier Credit Note Create Repository
 * Stores a draft note. From a bill: supplier, vendor and currency come from
 * the bill and no lines means "credit everything still open on it".
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type {
  CountryLanguage,
  Currencies,
} from "next-vibe/core/i18n/core/config";
import { CurrenciesArr, defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { purchasingVendors } from "@/purchasing/db";

import { paymentBills } from "../../db";
import { BillStatus } from "../../enum";
import { vendorCreditNotes } from "../db";
import { VendorCreditStatus } from "../enum";
import {
  billVendorId,
  failWith,
  insertLines,
  refreshNoteTotals,
  remainingBillLines,
  requireVendorCreditMember,
} from "../shared";
import type {
  VendorCreditCreateRequestOutput,
  VendorCreditCreateResponseOutput,
} from "./definition";

export class VendorCreditCreateRepository {
  static async create(
    userId: string,
    data: VendorCreditCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditCreateResponseOutput>> {
    try {
      const access = await requireVendorCreditMember(
        userId,
        data.companyId,
        true,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }

      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        let supplierName = data.supplierName ?? null;
        let supplierVatNumber = data.supplierVatNumber || null;
        let vendorId = data.vendorId ?? null;
        let partnerId: string | null = null;
        let currency: Currencies =
          data.currency ??
          CurrenciesArr.find((code) => code === company?.currency) ??
          "EUR";

        if (data.originalBillId) {
          const [bill] = await tx
            .select()
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.id, data.originalBillId),
                eq(paymentBills.companyId, data.companyId),
              ),
            )
            .limit(1)
            .for("share");
          if (
            !bill ||
            !bill.journalEntryId ||
            (bill.status !== BillStatus.APPROVED &&
              bill.status !== BillStatus.PAID)
          ) {
            return failWith(
              locale,
              "errors.billNotCreditable",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          supplierName = bill.supplierName;
          supplierVatNumber = supplierVatNumber ?? bill.supplierVatNumber;
          vendorId = billVendorId(bill);
          currency = bill.currency;
        }

        if (vendorId) {
          const [vendor] = await tx
            .select({
              name: purchasingVendors.name,
              vatNumber: purchasingVendors.vatNumber,
              partnerId: purchasingVendors.partnerId,
            })
            .from(purchasingVendors)
            .where(
              and(
                eq(purchasingVendors.id, vendorId),
                eq(purchasingVendors.companyId, data.companyId),
              ),
            )
            .limit(1);
          if (!vendor) {
            return failWith(
              locale,
              "errors.vendorNotFound",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          supplierName = supplierName ?? vendor.name;
          supplierVatNumber = supplierVatNumber ?? vendor.vatNumber;
          partnerId = vendor.partnerId;
        }
        if (!supplierName) {
          return failWith(
            locale,
            "errors.supplierRequired",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }

        const [note] = await tx
          .insert(vendorCreditNotes)
          .values({
            companyId: data.companyId,
            vendorId,
            partnerId,
            supplierName,
            supplierVatNumber,
            creditNoteNumber: data.creditNoteNumber,
            originalBillId: data.originalBillId ?? null,
            issueDate: data.issueDate,
            currency,
            status: VendorCreditStatus.DRAFT,
            reason: data.reason || null,
            createdByUserId: userId,
          })
          .returning();
        if (!note) {
          return failWith(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }

        // Free lines without their own account take the form's account.
        const lines =
          data.lines.length > 0 || !data.originalBillId
            ? data.lines.map((line) =>
                line.originalBillLineId || line.accountId
                  ? line
                  : { ...line, accountId: data.accountId },
              )
            : await remainingBillLines(tx, data.companyId, data.originalBillId);
        const lineError =
          lines.length === 0
            ? "errors.noLines"
            : await insertLines(tx, note, lines);
        if (lineError) {
          // Nothing of a refused draft stays (lines cascade).
          await tx
            .delete(vendorCreditNotes)
            .where(eq(vendorCreditNotes.id, note.id));
          return failWith(
            locale,
            lineError,
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const totals = await refreshNoteTotals(tx, note.id);

        logger.info("Supplier credit note drafted", {
          creditNoteId: note.id,
          originalBillId: note.originalBillId,
          total: totals.total,
        });
        return success({
          note: {
            id: note.id,
            creditNoteNumber: note.creditNoteNumber,
            status: VendorCreditStatus.DRAFT,
            currency: note.currency,
            ...totals,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to create supplier credit note", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
