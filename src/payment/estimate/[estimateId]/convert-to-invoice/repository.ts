/**
 * Convert Estimate to Invoice Repository
 * Creates a draft invoice from a SENT or ACCEPTED estimate, sets invoiceId on estimate,
 * marks estimate as CONVERTED.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { nextCompanyInvoiceSequence } from "@/finance/document-number";
import { lineShape } from "@/finance/line-shape";
import { salesOrders } from "@/sales/db";
import {
  SalesInvoiceMode,
  SalesInvoiceStatus,
  SalesOrderStatus,
} from "@/sales/enum";
import { SalesOrderInvoiceRepository } from "@/sales/order/[orderId]/invoice/repository";
import { getLineSettlementPolicy } from "@/tax/line-settlement";

import {
  paymentEstimateLines,
  paymentEstimates,
  paymentInvoiceLines,
  paymentInvoices,
} from "../../../db";
import { EstimateStatus, InvoiceStatus } from "../../../enum";
import type {
  EstimateConvertToInvoiceResponseOutput,
  EstimateConvertToInvoiceUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class EstimateConvertToInvoiceRepository {
  static async convertToInvoice(
    userId: string,
    urlPathParams: EstimateConvertToInvoiceUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateConvertToInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, urlPathParams.estimateId))
        .limit(1);

      if (!estimate) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // An accepted quote is a sales order. Its invoice comes from the order,
      // which knows what was billed before, so nothing is billed twice.
      const [order] = await db
        .select({ id: salesOrders.id, orderNumber: salesOrders.orderNumber })
        .from(salesOrders)
        .where(
          and(
            eq(salesOrders.estimateId, estimate.id),
            ne(salesOrders.status, SalesOrderStatus.CANCELLED),
          ),
        )
        .limit(1);
      if (order) {
        return await EstimateConvertToInvoiceRepository.invoiceOrder(
          userId,
          estimate,
          order,
          logger,
          locale,
        );
      }

      return await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, estimate.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: estimate.companyId },
          tx,
        );
        if (!access?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [lockedEstimate] = await tx
          .select()
          .from(paymentEstimates)
          .where(
            and(
              eq(paymentEstimates.id, urlPathParams.estimateId),
              eq(paymentEstimates.companyId, estimate.companyId),
            ),
          )
          .limit(1)
          .for("update");
        if (
          !lockedEstimate ||
          lockedEstimate.invoiceId ||
          (lockedEstimate.status !== EstimateStatus.SENT &&
            lockedEstimate.status !== EstimateStatus.ACCEPTED)
        ) {
          return fail({
            message: t("post.errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        // Accepted since the check above: the order bills it, not this copy.
        const [lateOrder] = await tx
          .select({ orderNumber: salesOrders.orderNumber })
          .from(salesOrders)
          .where(
            and(
              eq(salesOrders.estimateId, lockedEstimate.id),
              ne(salesOrders.status, SalesOrderStatus.CANCELLED),
            ),
          )
          .limit(1);
        if (lateOrder) {
          return fail({
            message: t("post.errors.orderExists", {
              orderNumber: lateOrder.orderNumber,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        // Copy estimate lines to invoice lines
        const estimateLineRows = await tx
          .select()
          .from(paymentEstimateLines)
          .where(eq(paymentEstimateLines.estimateId, lockedEstimate.id))
          .orderBy(paymentEstimateLines.sortOrder);

        const grossUnits = estimateLineRows.reduce(
          (sum, line) => sum + Math.round(line.lineTotal * 10_000),
          0,
        );
        const settlement = getLineSettlementPolicy(
          lockedEstimate.currency,
          lockedEstimate.metadata,
        );
        const taxUnits = estimateLineRows.reduce(
          (sum, line) => sum + Math.round(line.taxAmount * 10_000),
          0,
        );
        const invalidSettlement =
          settlement &&
          (estimateLineRows.some(
            (line) =>
              Math.round(line.lineTotal * 10_000) % 100 !== 0 ||
              Math.round(line.taxAmount * 10_000) % 100 !== 0,
          ) ||
            grossUnits !== Math.round(lockedEstimate.total * 10_000) ||
            taxUnits !== Math.round(lockedEstimate.taxAmount * 10_000) ||
            grossUnits - taxUnits !==
              Math.round(lockedEstimate.subtotal * 10_000));
        const cents = Math.round(grossUnits / 100);
        if (
          invalidSettlement ||
          !Number.isSafeInteger(grossUnits) ||
          cents < 0 ||
          cents > 9_999_999_999 ||
          cents !== Math.round(Math.round(lockedEstimate.total * 10_000) / 100)
        ) {
          return fail({
            message: t("post.errors.reconcile"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const nextSeq = await nextCompanyInvoiceSequence(
          tx,
          lockedEstimate.companyId,
        );
        const arInvoiceId = `AR-${lockedEstimate.companyId.slice(0, 8)}-${String(nextSeq).padStart(6, "0")}`;
        const currency = lockedEstimate.currency;
        const customerTerms = lockedEstimate.partnerId
          ? ((
              await tx
                .select({ termsId: contactPartners.customerPaymentTermsId })
                .from(contactPartners)
                .where(
                  and(
                    eq(contactPartners.id, lockedEstimate.partnerId),
                    eq(contactPartners.companyId, lockedEstimate.companyId),
                  ),
                )
                .limit(1)
            )[0]?.termsId ?? null)
          : null;

        // Create invoice from estimate
        const [invoice] = await tx
          .insert(paymentInvoices)
          .values({
            userId,
            companyId: lockedEstimate.companyId,
            providerInvoiceId: arInvoiceId,
            invoiceSequenceNumber: nextSeq,
            currency,
            status: InvoiceStatus.DRAFT,
            amount: (cents / 100).toFixed(2),
            notes: lockedEstimate.notes ?? null,
            // The quote's customer master: legal snapshot and terms on send.
            partnerId: lockedEstimate.partnerId,
            paymentTermsId: customerTerms,
            metadata: {
              ...(settlement ? { lineSettlement: settlement } : {}),
              estimateId: lockedEstimate.id,
              estimateNumber: lockedEstimate.estimateNumber,
              ...(lockedEstimate.customerId
                ? { customerId: lockedEstimate.customerId }
                : {}),
              ...(lockedEstimate.customerName
                ? { customerName: lockedEstimate.customerName }
                : {}),
              ...(lockedEstimate.customerEmail
                ? { customerEmail: lockedEstimate.customerEmail }
                : {}),
            },
          })
          .returning();

        if (!invoice) {
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        if (estimateLineRows.length > 0) {
          await tx.insert(paymentInvoiceLines).values(
            estimateLineRows.map((l) => ({
              invoiceId: invoice.id,
              description: l.description,
              productId: l.productId ?? null,
              quantity: l.quantity,
              unitPrice: l.unitPrice,
              taxRate: l.taxRate,
              taxAmount: l.taxAmount,
              lineTotal: l.lineTotal,
              ...lineShape(l),
              sortOrder: l.sortOrder ?? 0,
            })),
          );
        }

        // Mark estimate as CONVERTED and set invoiceId
        await tx
          .update(paymentEstimates)
          .set({
            status: EstimateStatus.CONVERTED,
            invoiceId: invoice.id,
            updatedAt: new Date(),
          })
          .where(eq(paymentEstimates.id, urlPathParams.estimateId));

        logger.info("Estimate converted to invoice", {
          estimateId: urlPathParams.estimateId,
          invoiceId: invoice.id,
          companyId: lockedEstimate.companyId,
        });

        return success({
          success: true,
          message: null,
          invoiceSequenceNumber: nextSeq,
          estimateNumber: lockedEstimate.estimateNumber,
          invoiceId: invoice.id,
        });
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to convert estimate to invoice", {
        error: parsed.message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Invoice what is due on the quote's order; the last one closes the quote. */
  private static async invoiceOrder(
    userId: string,
    estimate: typeof paymentEstimates.$inferSelect,
    order: { id: string; orderNumber: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EstimateConvertToInvoiceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const result = await SalesOrderInvoiceRepository.invoice(
      order.id,
      userId,
      { mode: SalesInvoiceMode.DELIVERED },
      logger,
      locale,
    );
    if (!result.success) {
      return result.errorType === ErrorResponseTypes.CONFLICT
        ? fail({
            message: t("post.errors.orderExists", {
              orderNumber: order.orderNumber,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          })
        : result;
    }
    const { invoiceId, invoiceStatus } = result.data.invoice;
    if (invoiceStatus === SalesInvoiceStatus.INVOICED) {
      await db
        .update(paymentEstimates)
        .set({
          status: EstimateStatus.CONVERTED,
          invoiceId,
          updatedAt: new Date(),
        })
        .where(eq(paymentEstimates.id, estimate.id));
    }
    const [invoice] = await db
      .select({ sequence: paymentInvoices.invoiceSequenceNumber })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, invoiceId))
      .limit(1);
    return success({
      success: true,
      message: null,
      invoiceSequenceNumber: invoice?.sequence ?? undefined,
      estimateNumber: estimate.estimateNumber,
      invoiceId,
    });
  }
}
