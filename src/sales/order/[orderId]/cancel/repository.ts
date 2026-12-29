/**
 * Sales Order Cancel Repository
 * Cancels a draft or confirmed order only while nothing is delivered or
 * invoiced; otherwise CONFLICT (stock and books already moved).
 */

import "server-only";

import { and, eq, gt, ne, or } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  salesDeliveries,
  salesOrderInvoices,
  salesOrderLines,
  salesOrders,
} from "../../../db";
import { SalesInvoiceStatus, SalesOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { authorizeOrder } from "../../shared/orders";
import type { SalesOrderCancelResponseOutput } from "./definition";

const CANCELLABLE: readonly string[] = [
  SalesOrderStatus.DRAFT,
  SalesOrderStatus.CONFIRMED,
];

export class SalesOrderCancelRepository {
  static async cancelOrder(
    orderId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderCancelResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeOrder(
        orderId,
        userId,
        CompanyMemberRole.MEMBER,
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
      return await db.transaction(async (tx) => {
        const [order] = await tx
          .select({ id: salesOrders.id, status: salesOrders.status })
          .from(salesOrders)
          .where(eq(salesOrders.id, orderId))
          .for("update");
        if (!order || !CANCELLABLE.includes(order.status)) {
          return fail({
            message: t("errors.cancelBlocked"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [delivery] = await tx
          .select({ id: salesDeliveries.id })
          .from(salesDeliveries)
          .where(eq(salesDeliveries.orderId, orderId))
          .limit(1);
        // Voided invoices no longer bind the order.
        const [invoice] = await tx
          .select({ id: salesOrderInvoices.id })
          .from(salesOrderInvoices)
          .innerJoin(
            paymentInvoices,
            eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
          )
          .where(
            and(
              eq(salesOrderInvoices.orderId, orderId),
              ne(paymentInvoices.status, InvoiceStatus.VOID),
            ),
          )
          .limit(1);
        const [moved] = await tx
          .select({ id: salesOrderLines.id })
          .from(salesOrderLines)
          .where(
            and(
              eq(salesOrderLines.orderId, orderId),
              or(
                gt(salesOrderLines.quantityDelivered, 0),
                gt(salesOrderLines.quantityInvoiced, 0),
              ),
            ),
          )
          .limit(1);
        if (delivery || invoice || moved) {
          return fail({
            message: t("errors.cancelBlocked"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const now = new Date();
        await tx
          .update(salesOrders)
          .set({
            status: SalesOrderStatus.CANCELLED,
            invoiceStatus: SalesInvoiceStatus.NOTHING,
            cancelledAt: now,
            updatedAt: now,
          })
          .where(eq(salesOrders.id, orderId));
        logger.info("Sales order cancelled", { orderId });
        return success({
          order: {
            id: orderId,
            status: SalesOrderStatus.CANCELLED,
            invoiceStatus: SalesInvoiceStatus.NOTHING,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to cancel sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
