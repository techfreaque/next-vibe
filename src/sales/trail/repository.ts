/**
 * Course of a sale Repository
 * Finds the sale any of its records belongs to and lists all of them. Nothing
 * is stored for it: the links are the ones the documents already carry.
 */

import "server-only";

import { and, eq, inArray, or, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { crmOpportunities } from "@/crm/db";
import { OpportunityStatus } from "@/crm/enum";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentEstimates, paymentInvoices } from "@/payment/db";
import { EstimateStatus, InvoiceStatus } from "@/payment/enum";

import { salesDeliveries, salesOrderInvoices, salesOrders } from "../db";
import {
  SalesDeliveryKind,
  SalesOrderStatus,
  SaleStepKind,
  SaleStepStatus,
  type SaleStepStatusDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import type {
  SaleTrailRequestOutput,
  SaleTrailResponseOutput,
} from "./definition";

type Step = SaleTrailResponseOutput["steps"][number];
type StepStatus = (typeof SaleStepStatusDB)[number];

const DEAL_STATUS: Record<string, StepStatus> = {
  [OpportunityStatus.OPEN]: SaleStepStatus.RUNNING,
  [OpportunityStatus.WON]: SaleStepStatus.WON,
  [OpportunityStatus.LOST]: SaleStepStatus.LOST,
};
const QUOTE_STATUS: Record<string, StepStatus> = {
  [EstimateStatus.DRAFT]: SaleStepStatus.DRAFT,
  [EstimateStatus.SENT]: SaleStepStatus.WITH_CUSTOMER,
  [EstimateStatus.ACCEPTED]: SaleStepStatus.ACCEPTED,
  [EstimateStatus.CONVERTED]: SaleStepStatus.ACCEPTED,
  [EstimateStatus.DECLINED]: SaleStepStatus.DECLINED,
  [EstimateStatus.EXPIRED]: SaleStepStatus.EXPIRED,
};
const ORDER_STATUS: Record<string, StepStatus> = {
  [SalesOrderStatus.DRAFT]: SaleStepStatus.DRAFT,
  [SalesOrderStatus.CONFIRMED]: SaleStepStatus.CONFIRMED,
  [SalesOrderStatus.PARTIALLY_DELIVERED]: SaleStepStatus.PARTIALLY_DELIVERED,
  [SalesOrderStatus.DELIVERED]: SaleStepStatus.DELIVERED,
  [SalesOrderStatus.CANCELLED]: SaleStepStatus.CANCELLED,
};

/** An invoice in the words of the person waiting for the money. */
function invoiceStatus(invoice: {
  status: string;
  paid: number;
  open: number;
}): StepStatus | null {
  switch (invoice.status) {
    case InvoiceStatus.DRAFT:
      return SaleStepStatus.DRAFT;
    case InvoiceStatus.VOID:
      return SaleStepStatus.CANCELLED;
    case InvoiceStatus.PAID:
      return SaleStepStatus.PAID;
    default:
      if (invoice.open <= 0) {
        // Settled by a credit note alone: nobody paid anything.
        return invoice.paid > 0 ? SaleStepStatus.PAID : null;
      }
      return invoice.paid > 0
        ? SaleStepStatus.PARTLY_PAID
        : SaleStepStatus.UNPAID;
  }
}

interface SaleKey {
  companyId: string;
  estimateId: string | null;
  orderId: string | null;
  dealId: string | null;
  invoiceId: string | null;
}

/** The record's company and its nearest neighbours in the sale. */
async function locate({
  recordType,
  recordId,
}: SaleTrailRequestOutput): Promise<SaleKey | null> {
  const key = (companyId: string, links: Partial<SaleKey>): SaleKey => ({
    companyId,
    estimateId: null,
    orderId: null,
    dealId: null,
    invoiceId: null,
    ...links,
  });
  switch (recordType) {
    case SaleStepKind.DEAL: {
      const [deal] = await db
        .select({
          companyId: crmOpportunities.companyId,
          estimateId: crmOpportunities.estimateId,
        })
        .from(crmOpportunities)
        .where(eq(crmOpportunities.id, recordId));
      return deal
        ? key(deal.companyId, { dealId: recordId, estimateId: deal.estimateId })
        : null;
    }
    case SaleStepKind.QUOTE: {
      const [quote] = await db
        .select({ companyId: paymentEstimates.companyId })
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, recordId));
      return quote?.companyId
        ? key(quote.companyId, { estimateId: recordId })
        : null;
    }
    case SaleStepKind.ORDER:
    case SaleStepKind.DELIVERY:
    case SaleStepKind.RETURN: {
      const [order] = await db
        .select({
          id: salesOrders.id,
          companyId: salesOrders.companyId,
          estimateId: salesOrders.estimateId,
        })
        .from(salesOrders)
        .where(
          recordType === SaleStepKind.ORDER
            ? eq(salesOrders.id, recordId)
            : inArray(
                salesOrders.id,
                db
                  .select({ id: salesDeliveries.orderId })
                  .from(salesDeliveries)
                  .where(eq(salesDeliveries.id, recordId)),
              ),
        );
      return order
        ? key(order.companyId, {
            orderId: order.id,
            estimateId: order.estimateId,
          })
        : null;
    }
    case SaleStepKind.INVOICE:
    case SaleStepKind.CREDIT_NOTE: {
      const [invoice] = await db
        .select({
          companyId: paymentInvoices.companyId,
          originalId: sql<
            string | null
          >`${paymentInvoices.metadata}->>'originalInvoiceId'`,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, recordId));
      if (!invoice?.companyId) {
        return null;
      }
      const invoiceId = invoice.originalId ?? recordId;
      const [order] = await db
        .select({ id: salesOrders.id, estimateId: salesOrders.estimateId })
        .from(salesOrderInvoices)
        .innerJoin(salesOrders, eq(salesOrders.id, salesOrderInvoices.orderId))
        .where(
          and(
            eq(salesOrderInvoices.invoiceId, invoiceId),
            eq(salesOrders.companyId, invoice.companyId),
          ),
        );
      const [quote] = order
        ? []
        : await db
            .select({ id: paymentEstimates.id })
            .from(paymentEstimates)
            .where(
              and(
                eq(paymentEstimates.invoiceId, invoiceId),
                eq(paymentEstimates.companyId, invoice.companyId),
              ),
            );
      return key(invoice.companyId, {
        invoiceId,
        orderId: order?.id ?? null,
        estimateId: order?.estimateId ?? quote?.id ?? null,
      });
    }
    default:
      return null;
  }
}

/** Invoices of the sale and the credit notes that correct them. */
async function invoiceSteps(
  companyId: string,
  invoiceIds: readonly string[],
): Promise<Omit<Step, "current">[]> {
  if (!invoiceIds.length) {
    return [];
  }
  const { payments, credits, paymentJoin, creditJoin, amountPaid, openAmount } =
    getInvoiceOpenBalanceParts(db, companyId);
  const originalId = sql<
    string | null
  >`${paymentInvoices.metadata}->>'originalInvoiceId'`;
  const rows = await db
    .select({
      id: paymentInvoices.id,
      number: paymentInvoices.invoiceNumber,
      status: paymentInvoices.status,
      amount: paymentInvoices.amount,
      currency: paymentInvoices.currency,
      createdAt: paymentInvoices.createdAt,
      originalId,
      paid: amountPaid,
      open: openAmount,
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        or(
          inArray(paymentInvoices.id, [...invoiceIds]),
          inArray(originalId, [...invoiceIds]),
        ),
      ),
    );
  return rows.map((row) => {
    const credit = row.originalId !== null;
    return {
      id: row.id,
      kind: credit ? SaleStepKind.CREDIT_NOTE : SaleStepKind.INVOICE,
      recordId: row.id,
      name: row.number ?? "",
      status:
        credit && row.status !== InvoiceStatus.VOID
          ? null
          : invoiceStatus({
              status: row.status,
              paid: Number(row.paid),
              open: Number(row.open),
            }),
      amount: Number(row.amount),
      currency: row.currency,
      date: row.createdAt,
    };
  });
}

export class SaleTrailRepository {
  static async trail(
    userId: string,
    data: SaleTrailRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SaleTrailResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const sale = await locate(data);
      if (!sale) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { companyId } = sale;
      const access = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const none: SQL = sql`false`;
      const [deals, quotes, orders] = await Promise.all([
        db
          .select()
          .from(crmOpportunities)
          .where(
            and(
              eq(crmOpportunities.companyId, companyId),
              or(
                sale.dealId ? eq(crmOpportunities.id, sale.dealId) : none,
                sale.estimateId
                  ? eq(crmOpportunities.estimateId, sale.estimateId)
                  : none,
              ),
            ),
          ),
        sale.estimateId
          ? db
              .select()
              .from(paymentEstimates)
              .where(
                and(
                  eq(paymentEstimates.companyId, companyId),
                  eq(paymentEstimates.id, sale.estimateId),
                ),
              )
          : [],
        db
          .select()
          .from(salesOrders)
          .where(
            and(
              eq(salesOrders.companyId, companyId),
              or(
                sale.orderId ? eq(salesOrders.id, sale.orderId) : none,
                sale.estimateId
                  ? eq(salesOrders.estimateId, sale.estimateId)
                  : none,
              ),
            ),
          ),
      ]);
      const orderIds = orders.map(({ id }) => id);
      const [deliveries, billed] = orderIds.length
        ? await Promise.all([
            db
              .select()
              .from(salesDeliveries)
              .where(inArray(salesDeliveries.orderId, orderIds)),
            db
              .select({ id: salesOrderInvoices.invoiceId })
              .from(salesOrderInvoices)
              .where(inArray(salesOrderInvoices.orderId, orderIds)),
          ])
        : [[], []];
      const invoices = await invoiceSteps(companyId, [
        ...new Set(
          [
            sale.invoiceId,
            ...quotes.map(({ invoiceId }) => invoiceId),
            ...billed.map(({ id }) => id),
          ].filter((id): id is string => Boolean(id)),
        ),
      ]);

      const documents: Omit<Step, "current">[] = [
        ...deals.map((deal) => ({
          id: deal.id,
          kind: SaleStepKind.DEAL,
          recordId: deal.id,
          name: deal.title,
          status: DEAL_STATUS[deal.status] ?? null,
          amount: null,
          currency: null,
          date: deal.createdAt,
        })),
        ...quotes.map((quote) => ({
          id: quote.id,
          kind: SaleStepKind.QUOTE,
          recordId: quote.id,
          name: quote.estimateNumber,
          status: QUOTE_STATUS[quote.status] ?? null,
          amount: quote.total,
          currency: quote.currency,
          date: quote.createdAt,
        })),
        ...orders.map((order) => ({
          id: order.id,
          kind: SaleStepKind.ORDER,
          recordId: order.id,
          name: order.orderNumber,
          status: ORDER_STATUS[order.status] ?? null,
          amount: order.total,
          currency: order.currency,
          date: order.orderDate,
        })),
      ];
      const followUps: Omit<Step, "current">[] = [
        ...deliveries.map((delivery) => ({
          id: delivery.id,
          kind:
            delivery.kind === SalesDeliveryKind.RETURN
              ? SaleStepKind.RETURN
              : SaleStepKind.DELIVERY,
          recordId: delivery.orderId,
          name: delivery.deliveryNumber,
          status: null,
          amount: null,
          currency: null,
          date: delivery.deliveredAt,
        })),
        ...invoices,
      ].toSorted((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));
      return success({
        steps: [...documents, ...followUps].map((step) => ({
          ...step,
          current: step.id === data.recordId,
        })),
      });
    } catch (error) {
      logger.error("Failed to read the course of a sale", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
