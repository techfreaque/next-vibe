/** Creates a draft supplier bill and its line items atomically. */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountType } from "@/chart-of-accounts/enum";
import {
  ledgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { markPartnerAsSupplier } from "@/contacts/partner/shared/document-customer";
import { ArchiveRepository } from "@/finance/document-archive/repository";
import { getDocumentAccess } from "@/finance/document-company-scope";
import {
  partnerPaymentTermsId,
  termDueDate,
} from "@/payment/payment-terms/shared";
import { purchaseOrderLines, purchaseOrders } from "@/purchasing/db";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import { refreshPurchaseOrderBilling } from "@/purchasing/order/three-way-match";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { paymentBillLines, paymentBills } from "../../db";
import { hasExactIncomingBill } from "../shared/duplicates";
import { billLineRefsInCompany } from "../shared/line-refs";
import { findSupplierByName } from "../shared/supplier";
import { calculateBillLine, summarizeBillLines } from "./amounts";
import { billDateToday, billDueDateFromTerms } from "./dates";
import type {
  BillCreateRequestOutput,
  BillCreateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

/** Purchase orders a supplier bill may reference. */
const BILLABLE_PO_STATUSES = new Set<string>([
  PurchaseOrderStatus.CONFIRMED,
  PurchaseOrderStatus.SENT,
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
  PurchaseOrderStatus.RECEIVED,
  PurchaseOrderStatus.BILLED,
]);

export class BillCreateRepository {
  static async createBill(
    userId: string,
    data: BillCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    platform = "api",
  ): Promise<ResponseType<BillCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const billDate = data.billDate
        ? new Date(data.billDate)
        : billDateToday();
      const suppliedDueDate = data.dueDate
        ? new Date(data.dueDate)
        : data.dueDate;
      if (
        !Number.isFinite(billDate.getTime()) ||
        (suppliedDueDate && !Number.isFinite(suppliedDueDate.getTime()))
      ) {
        return fail({
          message: t("post.errors.dates"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const lineSettlement = supportsLineCentSettlement(data.currency)
        ? LINE_SETTLEMENT_V1
        : undefined;
      const lines = (data.lineItems ?? []).map((line, sortOrder) => ({
        ...calculateBillLine(line, lineSettlement),
        description: line.description,
        productId: line.productId ?? null,
        expenseAccountId: line.expenseAccountId ?? null,
        purchaseOrderLineId: line.purchaseOrderLineId ?? null,
        sortOrder,
      }));
      const totals = summarizeBillLines(lines);
      if (!totals.valid) {
        return fail({
          message: t("post.errors.amounts"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await ledgerTransaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: data.companyId },
          tx,
        );
        if (!company || !access?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (
          // Expense accounts are checked (type, postable) further down.
          !(await billLineRefsInCompany(
            tx,
            data.companyId,
            userId,
            lines.map((line) => ({ productId: line.productId })),
          ))
        ) {
          return fail({
            message: t("post.errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        // A bill can reference a purchase order: the vendor and currency must
        // match, linked lines must belong to it (three-way match at approval).
        const linkedLineIds = [
          ...new Set(
            lines.flatMap((line) =>
              line.purchaseOrderLineId ? [line.purchaseOrderLineId] : [],
            ),
          ),
        ];
        const [order] = data.purchaseOrderId
          ? await tx
              .select({
                id: purchaseOrders.id,
                vendorId: purchaseOrders.vendorId,
                currency: purchaseOrders.currency,
                status: purchaseOrders.status,
              })
              .from(purchaseOrders)
              .where(
                and(
                  eq(purchaseOrders.id, data.purchaseOrderId),
                  eq(purchaseOrders.companyId, data.companyId),
                ),
              )
              .limit(1)
              .for("update")
          : [];
        if (
          (data.purchaseOrderId &&
            (!order ||
              order.currency !== data.currency ||
              (data.vendorId !== undefined &&
                data.vendorId !== order.vendorId) ||
              !BILLABLE_PO_STATUSES.has(order.status))) ||
          (!order && linkedLineIds.length > 0)
        ) {
          return fail({
            message: t("post.errors.purchaseOrder"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (order && linkedLineIds.length > 0) {
          const owned = await tx
            .select({ id: purchaseOrderLines.id })
            .from(purchaseOrderLines)
            .where(
              and(
                eq(purchaseOrderLines.poId, order.id),
                inArray(purchaseOrderLines.id, linkedLineIds),
              ),
            );
          if (owned.length !== linkedLineIds.length) {
            return fail({
              message: t("post.errors.purchaseOrderLine"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }
        // A typed name that is exactly one contact is that supplier.
        const vendorId =
          data.vendorId ??
          order?.vendorId ??
          (data.supplierName
            ? await findSupplierByName(tx, data.companyId, data.supplierName)
            : null);
        if (vendorId) {
          await markPartnerAsSupplier(tx, data.companyId, vendorId);
        }
        const [vendor] = vendorId
          ? await tx
              .select({
                id: contactPartners.id,
                name: contactPartners.name,
                vatNumber: contactPartners.vatNumber,
                paymentTermsDays: contactPartners.vendorPaymentTermsDays,
              })
              .from(contactPartners)
              .where(
                and(
                  eq(contactPartners.id, vendorId),
                  eq(contactPartners.companyId, data.companyId),
                  eq(contactPartners.isVendor, true),
                  eq(contactPartners.isActive, true),
                ),
              )
              .limit(1)
              .for("share")
          : [];
        if (vendorId && !vendor) {
          return fail({
            message: t("post.errors.vendor"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const billNumber = data.billNumber?.trim() || null;
        if (data.original && !billNumber) {
          return fail({
            message: t("post.widget.originalNumber"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        // No due date given: the vendor contact's payment terms (last
        // instalment), else the vendor's payment days.
        const vendorTermsId =
          suppliedDueDate === undefined && vendor
            ? await partnerPaymentTermsId(
                tx,
                data.companyId,
                vendor.id,
                "vendor",
              )
            : null;
        const termsDueDate = vendorTermsId
          ? await termDueDate(tx, data.companyId, vendorTermsId, billDate)
          : null;
        const dueDate =
          suppliedDueDate === undefined
            ? (termsDueDate ??
              billDueDateFromTerms(billDate, vendor?.paymentTermsDays) ??
              null)
            : suppliedDueDate;
        const supplierName = vendor?.name ?? data.supplierName?.trim();
        if (!supplierName) {
          return fail({
            message: t("post.errors.supplier"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const supplierVatNumber =
          data.supplierVatNumber?.trim() || vendor?.vatNumber || null;
        if (
          await hasExactIncomingBill(tx, {
            companyId: data.companyId,
            vendorId: vendor?.id,
            supplierName,
            supplierVatNumber,
            billNumber,
            billDate,
            currency: data.currency,
            total: totals.total,
          })
        ) {
          return fail({
            message: t("post.errors.conflict.description"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const expenseAccountIds = [
          ...new Set(
            lines.flatMap((line) =>
              line.expenseAccountId ? [line.expenseAccountId] : [],
            ),
          ),
        ];
        if (expenseAccountIds.length > 0) {
          const accounts = await tx
            .select({ id: accountNodes.id })
            .from(accountNodes)
            .where(
              and(
                inArray(accountNodes.id, expenseAccountIds),
                eq(accountNodes.companyId, data.companyId),
                eq(accountNodes.type, AccountType.EXPENSE),
                eq(accountNodes.isActive, true),
                eq(accountNodes.isPostable, true),
              ),
            )
            .orderBy(accountNodes.id)
            .for("share");
          if (accounts.length !== expenseAccountIds.length) {
            return fail({
              message: t("post.errors.expenseAccount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }

        const [bill] = await tx
          .insert(paymentBills)
          .values({
            companyId: data.companyId,
            vendorId: vendor?.id ?? null,
            purchaseOrderId: order?.id ?? null,
            supplierName,
            supplierVatNumber,
            billNumber,
            billDate,
            dueDate,
            currency: data.currency,
            notes: data.notes ?? null,
            metadata:
              vendor || lineSettlement || order
                ? {
                    vendorId: vendor?.id,
                    lineSettlement,
                    purchaseOrderId: order?.id,
                  }
                : null,
            subtotal: totals.subtotal,
            taxAmount: totals.taxAmount,
            total: totals.total,
          })
          .returning();
        if (!bill) {
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        if (lines.length > 0) {
          await tx
            .insert(paymentBillLines)
            .values(lines.map((line) => ({ ...line, billId: bill.id })));
        }

        if (data.original) {
          const archived = await ArchiveRepository.register(
            {
              ...data.original,
              companyId: data.companyId,
              billId: bill.id,
              accountingDocument: false,
            },
            { actor: userId, platform, locale, logger },
            tx,
          );
          if (!archived.success) {
            return archived;
          }
        }

        if (order) {
          await refreshPurchaseOrderBilling(tx, {
            companyId: data.companyId,
            poId: order.id,
            latestBillId: bill.id,
          });
        }

        logger.info("AP bill created", {
          billId: bill.id,
          companyId: bill.companyId,
          lineCount: lines.length,
        });
        return success({
          id: bill.id,
          companyIdResponse: bill.companyId,
          supplierNameResponse: bill.supplierName,
          billNumberResponse: bill.billNumber,
          status: bill.status,
          subtotal: bill.subtotal,
          taxAmount: bill.taxAmount,
          total: bill.total,
          currencyResponse: bill.currency,
          createdAt: bill.createdAt,
        });
      });
    } catch (error) {
      logger.error("Failed to create AP bill", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
