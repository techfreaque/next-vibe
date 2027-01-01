import "server-only";

import { and, eq, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { companyBookingDay } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { roundToTwoDecimals } from "@/finance/money";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import {
  partnerPaymentTermsId,
  termDueDate,
} from "@/payment/payment-terms/shared";

import { purchaseOrderLines, purchaseOrders } from "../../../db";
import { PURCHASE_ORDER_BILLABLE_STATUSES } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  billedByPoLine,
  type BilledTotals,
  refreshPurchaseOrderBilling,
} from "../../three-way-match";
import type definition from "./definition";

const UNITS = 10_000;
/**
 * Received-minus-billed quantity per PO line. The last bill for a line takes
 * the remaining agreed net and VAT, so the bills of a PO add up to the PO
 * exactly. Returns null when a line's agreed amounts are inconsistent.
 */
export function billableLines(
  lines: ReadonlyArray<{
    id: string;
    description: string;
    productId: string | null;
    quantity: number;
    quantityReceived: number;
    unitPrice: number;
    taxRate: number;
    taxAmount: number;
    lineTotal: number;
    sortOrder: number | null;
  }>,
  billed: ReadonlyMap<string, BilledTotals>,
): Array<{
  poLineId: string;
  description: string;
  productId: string | null;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  lineTotal: number;
  sortOrder: number;
}> | null {
  const result = [];
  for (const line of lines) {
    const prior = billed.get(line.id) ?? { quantity: 0, net: 0, tax: 0 };
    const orderedUnits = Math.round(line.quantity * UNITS);
    const billedUnits = Math.round(prior.quantity * UNITS);
    const billableUnits =
      Math.min(Math.round(line.quantityReceived * UNITS), orderedUnits) -
      billedUnits;
    if (billableUnits <= 0) {
      continue;
    }
    const agreedNet = line.lineTotal - line.taxAmount;
    if (!(agreedNet >= 0) || !(line.taxAmount >= 0)) {
      return null;
    }
    const last = billedUnits + billableUnits === orderedUnits;
    const quantity = billableUnits / UNITS;
    const net = last
      ? (Math.round(agreedNet * UNITS) - Math.round(prior.net * UNITS)) / UNITS
      : roundToTwoDecimals((agreedNet * billableUnits) / orderedUnits);
    const tax = last
      ? (Math.round(line.taxAmount * UNITS) - Math.round(prior.tax * UNITS)) /
        UNITS
      : roundToTwoDecimals((line.taxAmount * billableUnits) / orderedUnits);
    if (net < 0 || tax < 0) {
      return null;
    }
    result.push({
      poLineId: line.id,
      description: line.description,
      productId: line.productId,
      quantity,
      unitPrice: line.unitPrice,
      taxRate: line.taxRate,
      taxAmount: tax,
      lineTotal: (Math.round(net * UNITS) + Math.round(tax * UNITS)) / UNITS,
      sortOrder: line.sortOrder ?? 0,
    });
  }
  return result;
}

export class OrderConvertToBillRepository {
  static async convertToBill(
    poId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<typeof definition.POST.types.ResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [owner] = await db
        .select({ companyId: purchaseOrders.companyId })
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, poId));
      if (!owner) {
        return fail({
          message: t("orderConvertToBill.post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      // Creates a supplier bill: same ACCOUNTANT role as bill create.
      const access = await CompanyAuthRepository.requireMember(
        userId,
        owner.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }

      return await db.transaction(async (tx) => {
        const conflict = fail({
          message: t("orderConvertToBill.post.errors.conflict.title"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
        const [order] = await tx
          .select({
            poNumber: purchaseOrders.poNumber,
            status: purchaseOrders.status,
            currency: purchaseOrders.currency,
            vendorId: purchaseOrders.vendorId,
            supplier: contactPartners.name,
            vatNumber: contactPartners.vatNumber,
            terms: contactPartners.vendorPaymentTermsDays,
            vendorPartnerId: contactPartners.id,
          })
          .from(purchaseOrders)
          .innerJoin(
            contactPartners,
            and(
              eq(purchaseOrders.vendorId, contactPartners.id),
              eq(purchaseOrders.companyId, contactPartners.companyId),
            ),
          )
          .where(
            and(
              eq(purchaseOrders.id, poId),
              eq(purchaseOrders.companyId, owner.companyId),
            ),
          )
          .for("update", { of: purchaseOrders });
        if (
          !order ||
          !PURCHASE_ORDER_BILLABLE_STATUSES.some(
            (status) => status === order.status,
          )
        ) {
          return conflict;
        }
        const currency = z.enum(CurrenciesArr).safeParse(order.currency);
        if (!currency.success) {
          return fail({
            message: t("orderConvertToBill.post.errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const lines = await tx
          .select({
            id: purchaseOrderLines.id,
            description: purchaseOrderLines.description,
            productId: purchaseOrderLines.productId,
            quantity: purchaseOrderLines.quantity,
            quantityReceived: purchaseOrderLines.quantityReceived,
            unitPrice: purchaseOrderLines.unitPrice,
            taxRate: purchaseOrderLines.taxRate,
            taxAmount: purchaseOrderLines.taxAmount,
            lineTotal: purchaseOrderLines.lineTotal,
            sortOrder: purchaseOrderLines.sortOrder,
          })
          .from(purchaseOrderLines)
          .where(eq(purchaseOrderLines.poId, poId))
          .orderBy(purchaseOrderLines.sortOrder, purchaseOrderLines.id)
          .for("update");
        // Every bill already raised against these lines, whatever its status.
        const billed = await billedByPoLine(tx, {
          companyId: owner.companyId,
          poLineIds: lines.map((line) => line.id),
        });
        const billLines = billableLines(lines, billed);
        if (!billLines) {
          return fail({
            message: t("orderConvertToBill.post.errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (billLines.length === 0) {
          return conflict;
        }
        const subtotalUnits = billLines.reduce(
          (sum, line) =>
            sum + Math.round((line.lineTotal - line.taxAmount) * 10_000),
          0,
        );
        const taxUnits = billLines.reduce(
          (sum, line) => sum + Math.round(line.taxAmount * 10_000),
          0,
        );

        const [{ count: previousBills } = { count: 0 }] = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.companyId, owner.companyId),
              eq(paymentBills.purchaseOrderId, poId),
            ),
          );
        const billId = crypto.randomUUID();
        const billDate = await companyBookingDay(tx, owner.companyId);
        // The vendor contact's payment terms (last instalment) win over the
        // vendor's plain payment days, as on a bill entered by hand.
        const vendorTermsId = await partnerPaymentTermsId(
          tx,
          owner.companyId,
          order.vendorPartnerId,
          "vendor",
        );
        const termsDueDate = vendorTermsId
          ? await termDueDate(tx, owner.companyId, vendorTermsId, billDate)
          : null;
        const dueDate =
          termsDueDate ?? (order.terms === null ? null : new Date(billDate));
        if (!termsDueDate && dueDate && order.terms !== null) {
          dueDate.setUTCDate(dueDate.getUTCDate() + order.terms);
        }
        const billNumber =
          previousBills > 0
            ? `${order.poNumber}-${previousBills + 1}`
            : order.poNumber;
        await tx.insert(paymentBills).values({
          id: billId,
          companyId: owner.companyId,
          vendorId: order.vendorId,
          purchaseOrderId: poId,
          supplierName: order.supplier,
          supplierVatNumber: order.vatNumber,
          billNumber,
          billDate,
          dueDate,
          currency: currency.data,
          status: BillStatus.RECEIVED,
          subtotal: subtotalUnits / 10_000,
          taxAmount: taxUnits / 10_000,
          total: (subtotalUnits + taxUnits) / 10_000,
          metadata: { purchaseOrderId: poId, vendorId: order.vendorId },
        });
        await tx.insert(paymentBillLines).values(
          billLines.map((line) => ({
            billId,
            purchaseOrderLineId: line.poLineId,
            description: line.description,
            productId: line.productId,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            taxRate: line.taxRate,
            taxAmount: line.taxAmount,
            lineTotal: line.lineTotal,
            sortOrder: line.sortOrder,
          })),
        );
        // Bill approval owns the payable posting (and the GRNI clearing).
        const { fullyBilled } = await refreshPurchaseOrderBilling(tx, {
          companyId: owner.companyId,
          poId,
          latestBillId: billId,
        });
        return success({
          result: {
            billId,
            billNumber,
            poId,
            lineCount: billLines.length,
            fullyBilled,
          },
        });
      });
    } catch (error) {
      logger.error(
        "Failed to convert purchase order to bill",
        parseError(error),
      );
      return fail({
        message: t("orderConvertToBill.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
