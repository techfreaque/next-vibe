/**
 * Supplier Credit Note Get Repository
 * Any member of the company may read; writes are flagged by `canWrite`.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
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

import { accountNodes, journalEntries } from "@/chart-of-accounts/db";

import {
  billActualCost,
  billCreditAmounts,
  readBillCreditNotes,
  readBillWriteOffUnits,
} from "../../../bill/shared/credit-cost";
import { paymentBillLines, paymentBills } from "../../../db";
import { decimalToUnits } from "../../../settlement";
import {
  vendorCreditAllocations,
  vendorCreditNoteLines,
  vendorCreditNotes,
} from "../../db";
import { VendorCreditStatus } from "../../enum";
import {
  billOpenUnits,
  failWith,
  noteRemainingUnits,
  requireVendorCreditMember,
  VENDOR_CREDIT_WRITE_ROLES,
} from "../../shared";
import type { VendorCreditGetResponseOutput } from "./definition";

export class VendorCreditGetRepository {
  static async get(
    creditNoteId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditGetResponseOutput>> {
    try {
      const [note] = await db
        .select()
        .from(vendorCreditNotes)
        .where(eq(vendorCreditNotes.id, creditNoteId))
        .limit(1);
      if (!note) {
        return failWith(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const access = await requireVendorCreditMember(
        userId,
        note.companyId,
        false,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }

      const [lines, allocations, bill, entry, remainingUnits] =
        await Promise.all([
          db
            .select({
              id: vendorCreditNoteLines.id,
              originalBillLineId: vendorCreditNoteLines.originalBillLineId,
              description: vendorCreditNoteLines.description,
              accountId: vendorCreditNoteLines.accountId,
              accountName: accountNodes.name,
              productId: vendorCreditNoteLines.productId,
              quantity: vendorCreditNoteLines.quantity,
              unitPrice: vendorCreditNoteLines.unitPrice,
              taxRate: vendorCreditNoteLines.taxRate,
              taxAmount: vendorCreditNoteLines.taxAmount,
              lineTotal: vendorCreditNoteLines.lineTotal,
              billLineProductId: paymentBillLines.productId,
              billLinePoLineId: paymentBillLines.purchaseOrderLineId,
            })
            .from(vendorCreditNoteLines)
            .leftJoin(
              accountNodes,
              and(
                eq(accountNodes.id, vendorCreditNoteLines.accountId),
                eq(accountNodes.companyId, note.companyId),
              ),
            )
            .leftJoin(
              paymentBillLines,
              eq(paymentBillLines.id, vendorCreditNoteLines.originalBillLineId),
            )
            .where(eq(vendorCreditNoteLines.creditNoteId, note.id))
            .orderBy(
              asc(vendorCreditNoteLines.sortOrder),
              asc(vendorCreditNoteLines.id),
            ),
          db
            .select({
              id: vendorCreditAllocations.id,
              kind: vendorCreditAllocations.kind,
              billId: vendorCreditAllocations.billId,
              billNumber: paymentBills.billNumber,
              amount: vendorCreditAllocations.amount,
              journalEntryId: vendorCreditAllocations.journalEntryId,
              allocatedAt: vendorCreditAllocations.allocatedAt,
              reversedAt: vendorCreditAllocations.reversedAt,
            })
            .from(vendorCreditAllocations)
            .leftJoin(
              paymentBills,
              eq(paymentBills.id, vendorCreditAllocations.billId),
            )
            .where(
              and(
                eq(vendorCreditAllocations.creditNoteId, note.id),
                eq(vendorCreditAllocations.companyId, note.companyId),
              ),
            )
            .orderBy(asc(vendorCreditAllocations.allocatedAt)),
          note.originalBillId
            ? db
                .select()
                .from(paymentBills)
                .where(
                  and(
                    eq(paymentBills.id, note.originalBillId),
                    eq(paymentBills.companyId, note.companyId),
                  ),
                )
                .limit(1)
                .then(async ([row]) => {
                  if (!row) {
                    return undefined;
                  }
                  const [open, notes, writeOffs] = await Promise.all([
                    billOpenUnits(db, row),
                    note.status === VendorCreditStatus.POSTED
                      ? readBillCreditNotes([row.id])
                      : [],
                    note.status === VendorCreditStatus.POSTED
                      ? readBillWriteOffUnits([row.id])
                      : undefined,
                  ]);
                  return {
                    billNumber: row.billNumber,
                    open: Math.max(0, open) / 10_000,
                    cost: writeOffs
                      ? billActualCost(
                          decimalToUnits(row.total),
                          billCreditAmounts(row, notes).costCreditUnits,
                          writeOffs.get(row.id) ?? 0,
                        )
                      : undefined,
                  };
                })
            : undefined,
          note.journalEntryId
            ? db
                .select({ entryNumber: journalEntries.entryNumber })
                .from(journalEntries)
                .where(
                  and(
                    eq(journalEntries.id, note.journalEntryId),
                    eq(journalEntries.companyId, note.companyId),
                  ),
                )
                .limit(1)
                .then((rows) => rows[0])
            : undefined,
          noteRemainingUnits(db, note),
        ]);

      const posted = note.status === VendorCreditStatus.POSTED;
      const remaining = posted ? remainingUnits / 10_000 : 0;
      return success({
        id: note.id,
        companyId: note.companyId,
        creditNoteNumber: note.creditNoteNumber,
        status: note.status,
        supplierName: note.supplierName,
        supplierVatNumber: note.supplierVatNumber,
        vendorId: note.vendorId,
        originalBillId: note.originalBillId,
        originalBillNumber: bill?.billNumber ?? null,
        originalBillOpen: bill?.open ?? null,
        originalBillCost: bill?.cost,
        issueDate: note.issueDate,
        currency: note.currency,
        subtotal: note.subtotal,
        taxAmount: note.taxAmount,
        total: note.total,
        allocated: posted
          ? Math.round((note.total - remaining) * 100) / 100
          : 0,
        remaining,
        reason: note.reason,
        journalEntryId: note.journalEntryId,
        journalEntryNumber: entry?.entryNumber ?? null,
        postedAt: note.postedAt,
        voidedAt: note.voidedAt,
        canWrite: VENDOR_CREDIT_WRITE_ROLES.includes(access.data.role),
        hasStockedLines: lines.some(
          (line) =>
            line.productId !== null ||
            line.billLineProductId !== null ||
            line.billLinePoLineId !== null,
        ),
        lines: lines.map((line) => ({
          id: line.id,
          originalBillLineId: line.originalBillLineId,
          description: line.description,
          accountId: line.accountId,
          accountName: line.accountName,
          productId: line.productId,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          taxRate: line.taxRate,
          taxAmount: line.taxAmount,
          lineTotal: line.lineTotal,
        })),
        allocations,
      });
    } catch (error) {
      logger.error("Failed to read supplier credit note", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
