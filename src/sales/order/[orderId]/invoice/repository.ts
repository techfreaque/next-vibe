/**
 * Sales Order Invoice Repository
 * Creates a DRAFT company invoice (payment_invoices) from the order in one
 * transaction: numbering via nextCompanyInvoiceSequence, tax regime check,
 * partner_id set, sales_order_invoices row, invoiced quantities and the
 * order's invoice status. Lines are priced with the invoice line rule, so
 * the full order invoiced equals the order totals; the invoice that
 * completes the order deducts earlier down payments per tax rate.
 */

import "server-only";

import { and, asc, eq, inArray, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { nextCompanyInvoiceSequence } from "@/finance/document-number";
import { type LineShape, lineShape } from "@/finance/line-shape";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";
import { scopedTranslation as regimeTranslation } from "@/tax/regime/i18n";
import { getCompanyTaxRegime } from "@/tax/regime/policy";

import { salesOrderInvoices, salesOrderLines, salesOrders } from "../../../db";
import {
  SalesInvoiceMode,
  SalesOrderInvoiceKind,
  type SalesOrderInvoiceKindValue,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  authorizeOrder,
  discountedUnitPrice,
  fromUnits,
  invoiceableUnits,
  isSalesCurrency,
  keptUnits,
  OPEN_ORDER_STATUSES,
  physicalProductIds,
  refreshInvoiceStatus,
  toUnits,
} from "../../shared/orders";
import type {
  SalesOrderInvoiceRequestOutput,
  SalesOrderInvoiceResponseOutput,
} from "./definition";

interface DraftLine extends LineShape {
  description: string;
  productId: string | null;
  quantity: number;
  unitPrice: number;
  taxRate: number;
}

const DAY_MS = 86_400_000;

/** Split `totalCents` over weights by largest remainder; sums exactly. */
export function allocateCents(
  totalCents: number,
  weights: readonly number[],
): number[] {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum <= 0) {
    return weights.map(() => 0);
  }
  const raw = weights.map((weight) => (totalCents * weight) / weightSum);
  const floors = raw.map(Math.floor);
  let rest = totalCents - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .toSorted((a, b) => b.fraction - a.fraction);
  for (const { index } of order) {
    if (rest <= 0) {
      break;
    }
    floors[index] += 1;
    rest -= 1;
  }
  return floors;
}

export class SalesOrderInvoiceRepository {
  static async invoice(
    orderId: string,
    userId: string,
    data: SalesOrderInvoiceRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const conflict = (
      message: Parameters<typeof t>[0],
    ): ResponseType<SalesOrderInvoiceResponseOutput> =>
      fail({ message: t(message), errorType: ErrorResponseTypes.CONFLICT });
    const invalid = (
      message: Parameters<typeof t>[0],
    ): ResponseType<SalesOrderInvoiceResponseOutput> =>
      fail({
        message: t(message),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    try {
      const access = await authorizeOrder(
        orderId,
        userId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
        {
          notFound: t("errors.notFound.description"),
          forbidden: t("errors.forbidden.description"),
        },
      );
      if (!access.success) {
        return access;
      }
      // Invoices are accounting documents: same roles as invoice create.
      if (!canManageCompanyDocuments(access.data.role)) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const companyId = access.data.companyId;
      const downPayment = data.mode === SalesInvoiceMode.DOWN_PAYMENT;
      if (
        downPayment &&
        (data.downPaymentPercent === undefined) ===
          (data.downPaymentAmount === undefined)
      ) {
        return invalid("errors.downPaymentInvalid");
      }
      const requested = new Map<string, number>();
      if (data.mode === SalesInvoiceMode.LINES) {
        for (const line of data.lines ?? []) {
          const units = toUnits(line.quantity);
          if (units === null || units <= 0 || requested.has(line.orderLineId)) {
            return invalid("errors.invalidLine");
          }
          requested.set(line.orderLineId, units);
        }
        if (!requested.size) {
          return conflict("errors.nothingToInvoice");
        }
      }

      return await withTransaction<
        ResponseType<SalesOrderInvoiceResponseOutput>
      >(logger, async (tx) => {
        const company = await lockLedgerCompany(tx, companyId);
        const [order] = await tx
          .select()
          .from(salesOrders)
          .where(
            and(
              eq(salesOrders.id, orderId),
              eq(salesOrders.companyId, companyId),
            ),
          )
          .for("update");
        if (!company || !order) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!OPEN_ORDER_STATUSES.includes(order.status)) {
          return conflict("errors.notOpen");
        }
        const lines = await tx
          .select()
          .from(salesOrderLines)
          .where(eq(salesOrderLines.orderId, orderId))
          .orderBy(asc(salesOrderLines.sortOrder))
          .for("update");
        const physical = await physicalProductIds(
          tx,
          lines.map((line) => line.productId),
        );
        const fullyInvoiced = lines.every(
          (line) =>
            Math.round(line.quantityInvoiced * 10_000) >= keptUnits(line),
        );
        if (fullyInvoiced) {
          return conflict("errors.nothingToInvoice");
        }

        // Earlier down payments that still count (not voided).
        const priorDownPayments = await tx
          .select({
            invoiceId: salesOrderInvoices.invoiceId,
            amount: salesOrderInvoices.amount,
          })
          .from(salesOrderInvoices)
          .innerJoin(
            paymentInvoices,
            eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
          )
          .where(
            and(
              eq(salesOrderInvoices.orderId, orderId),
              eq(salesOrderInvoices.kind, SalesOrderInvoiceKind.DOWN_PAYMENT),
              ne(paymentInvoices.status, InvoiceStatus.VOID),
            ),
          );
        const priorDownPaymentCents = priorDownPayments.reduce(
          (sum, row) => sum + Math.round(row.amount * 100),
          0,
        );

        const drafts: DraftLine[] = [];
        const invoicedUnits = new Map<string, number>();
        let kind: typeof SalesOrderInvoiceKindValue =
          SalesOrderInvoiceKind.REGULAR;

        if (downPayment) {
          kind = SalesOrderInvoiceKind.DOWN_PAYMENT;
          const netByRate = new Map<number, number>();
          for (const line of lines) {
            netByRate.set(
              line.taxRate,
              (netByRate.get(line.taxRate) ?? 0) +
                Math.round(line.lineTotal * 100),
            );
          }
          const orderNetCents = [...netByRate.values()].reduce(
            (sum, cents) => sum + cents,
            0,
          );
          const targetCents =
            data.downPaymentPercent !== undefined
              ? Math.round((orderNetCents * data.downPaymentPercent) / 100)
              : Math.round((data.downPaymentAmount ?? 0) * 100);
          if (
            targetCents <= 0 ||
            priorDownPaymentCents + targetCents > orderNetCents
          ) {
            return conflict("errors.downPaymentTooLarge");
          }
          const rates = [...netByRate.keys()].toSorted((a, b) => b - a);
          const shares = allocateCents(
            targetCents,
            rates.map((rate) => netByRate.get(rate) ?? 0),
          );
          const label =
            data.downPaymentPercent !== undefined
              ? `${t("orderInvoice.widget.downPaymentLine")} ${data.downPaymentPercent} % ${order.orderNumber}`
              : `${t("orderInvoice.widget.downPaymentLine")} ${order.orderNumber}`;
          rates.forEach((rate, index) => {
            const cents = shares[index] ?? 0;
            if (cents > 0) {
              drafts.push({
                description: label,
                productId: null,
                quantity: 1,
                unitPrice: cents / 100,
                taxRate: rate,
              });
            }
          });
        } else {
          for (const line of lines) {
            const open =
              keptUnits(line) - Math.round(line.quantityInvoiced * 10_000);
            let units = 0;
            if (data.mode === SalesInvoiceMode.LINES) {
              units = requested.get(line.id) ?? 0;
              if (units > open) {
                return conflict("errors.overInvoice");
              }
            } else {
              units = Math.min(open, invoiceableUnits(line, physical));
            }
            if (units > 0) {
              invoicedUnits.set(line.id, units);
              drafts.push({
                description: line.description,
                productId: line.productId,
                quantity: fromUnits(units),
                unitPrice: discountedUnitPrice(
                  line.unitPrice,
                  line.discountPercent,
                ),
                taxRate: line.taxRate,
                ...lineShape(line),
              });
            }
          }
          if (
            data.mode === SalesInvoiceMode.LINES &&
            [...requested.keys()].some(
              (lineId) => !lines.some((line) => line.id === lineId),
            )
          ) {
            return conflict("errors.overInvoice");
          }
          if (!drafts.length) {
            return conflict("errors.nothingToInvoice");
          }
          const completes = lines.every(
            (line) =>
              Math.round(line.quantityInvoiced * 10_000) +
                (invoicedUnits.get(line.id) ?? 0) >=
              keptUnits(line),
          );
          if (completes && priorDownPayments.length) {
            const downPaymentLines = await tx
              .select({
                quantity: paymentInvoiceLines.quantity,
                unitPrice: paymentInvoiceLines.unitPrice,
                taxRate: paymentInvoiceLines.taxRate,
              })
              .from(paymentInvoiceLines)
              .where(
                inArray(
                  paymentInvoiceLines.invoiceId,
                  priorDownPayments.map((row) => row.invoiceId),
                ),
              );
            const byRate = new Map<number, number>();
            for (const line of downPaymentLines) {
              byRate.set(
                line.taxRate,
                (byRate.get(line.taxRate) ?? 0) +
                  Math.round(line.quantity * line.unitPrice * 100),
              );
            }
            for (const [rate, cents] of [...byRate].toSorted(
              (a, b) => b[0] - a[0],
            )) {
              drafts.push({
                description: `${t("orderInvoice.widget.downPaymentDeduction")} ${order.orderNumber}`,
                productId: null,
                quantity: -1,
                unitPrice: cents / 100,
                taxRate: rate,
              });
            }
          }
        }

        const currency = order.currency;
        if (!isSalesCurrency(currency)) {
          return invalid("errors.invalidCurrency");
        }
        const settlement = supportsLineCentSettlement(currency)
          ? LINE_SETTLEMENT_V1
          : undefined;
        const computed = drafts.map((line, sortOrder) => ({
          description: line.description,
          productId: line.productId,
          sortOrder,
          ...lineShape(line),
          ...calculateInvoiceLine(line, settlement),
        }));
        const regime = await getCompanyTaxRegime(tx, companyId, new Date());
        if (regime.exempt && computed.some((line) => line.taxRate > 0)) {
          return fail({
            message: regimeTranslation.scopedT(locale).t("saleConflict"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const grossUnits = computed.reduce(
          (sum, line) => sum + Math.round(line.lineTotal * 10_000),
          0,
        );
        const taxUnits = computed.reduce(
          (sum, line) => sum + Math.round(line.taxAmount * 10_000),
          0,
        );
        const totalCents = Math.round(grossUnits / 100);
        if (totalCents <= 0) {
          return conflict(
            priorDownPayments.length && !downPayment
              ? "errors.finalNotPositive"
              : "errors.nothingToInvoice",
          );
        }
        if (!Number.isSafeInteger(totalCents) || totalCents > 9_999_999_999) {
          return invalid("errors.invalidLine");
        }
        const taxCents = Math.round(taxUnits / 100);
        const netCents = totalCents - taxCents;

        const [partner] = await tx
          .select({
            name: contactPartners.name,
            email: contactPartners.email,
          })
          .from(contactPartners)
          .where(eq(contactPartners.id, order.partnerId));
        const nextSeq = await nextCompanyInvoiceSequence(tx, companyId);
        const today = new Date();
        const dueDate =
          data.dueDate ??
          (order.paymentTermsDays === null
            ? null
            : new Date(today.getTime() + order.paymentTermsDays * DAY_MS));
        const [invoice] = await tx
          .insert(paymentInvoices)
          .values({
            userId,
            companyId,
            partnerId: order.partnerId,
            // The order's terms give the invoice its instalment schedule
            // (and due date) when it is issued.
            paymentTermsId: order.paymentTermsId,
            providerInvoiceId: `AR-${companyId.slice(0, 8)}-${String(nextSeq).padStart(6, "0")}`,
            invoiceSequenceNumber: nextSeq,
            currency,
            status: InvoiceStatus.DRAFT,
            amount: (totalCents / 100).toFixed(2),
            dueDate,
            notes: order.customerReference
              ? `${t("response.customerReference")}: ${order.customerReference}`
              : null,
            metadata: {
              ...(settlement ? { lineSettlement: settlement } : {}),
              salesOrderId: order.id,
              salesOrderNumber: order.orderNumber,
              salesInvoiceKind: kind,
              // Units invoiced per order line: a void gives them back.
              salesOrderLineUnits: Object.fromEntries(invoicedUnits),
              ...(partner?.name ? { customerName: partner.name } : {}),
              ...(partner?.email ? { customerEmail: partner.email } : {}),
            },
          })
          .returning({ id: paymentInvoices.id });
        if (!invoice) {
          return fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        await tx
          .insert(paymentInvoiceLines)
          .values(computed.map((line) => ({ ...line, invoiceId: invoice.id })));
        await tx.insert(salesOrderInvoices).values({
          orderId,
          invoiceId: invoice.id,
          kind,
          amount: netCents / 100,
        });
        for (const line of lines) {
          const units = invoicedUnits.get(line.id);
          if (units) {
            await tx
              .update(salesOrderLines)
              .set({
                quantityInvoiced: fromUnits(
                  Math.round(line.quantityInvoiced * 10_000) + units,
                ),
              })
              .where(eq(salesOrderLines.id, line.id));
          }
        }
        const invoiceStatus = await refreshInvoiceStatus(
          tx,
          orderId,
          order.status,
        );
        logger.info("Sales order invoiced", {
          orderId,
          invoiceId: invoice.id,
          kind,
          totalCents,
        });
        return success({
          invoice: {
            invoiceId: invoice.id,
            kind,
            netAmount: netCents / 100,
            taxAmount: taxCents / 100,
            total: totalCents / 100,
            lineCount: computed.length,
            invoiceStatus,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to invoice sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
