/**
 * Sales Order Confirm Repository
 * DRAFT with at least one line -> CONFIRMED; lines lock, invoicing status set.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { salesOrderLines, salesOrders } from "../../../db";
import { SalesOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { refreshInvoiceStatus, withDraftOrder } from "../../shared/orders";
import type { SalesOrderConfirmResponseOutput } from "./definition";

export class SalesOrderConfirmRepository {
  static async confirmOrder(
    orderId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderConfirmResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await withDraftOrder(
        orderId,
        userId,
        logger,
        locale,
        {
          notFound: t("errors.notFound.description"),
          forbidden: t("errors.forbidden.description"),
          notDraft: t("errors.notDraft"),
        },
        async (tx, order) => {
          const [line] = await tx
            .select({ id: salesOrderLines.id })
            .from(salesOrderLines)
            .where(eq(salesOrderLines.orderId, order.id))
            .limit(1);
          if (!line) {
            return fail({
              message: t("errors.noLines"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          const now = new Date();
          await tx
            .update(salesOrders)
            .set({
              status: SalesOrderStatus.CONFIRMED,
              confirmedAt: now,
              updatedAt: now,
            })
            .where(eq(salesOrders.id, order.id));
          const invoiceStatus = await refreshInvoiceStatus(
            tx,
            order.id,
            SalesOrderStatus.CONFIRMED,
          );
          logger.info("Sales order confirmed", { orderId: order.id });
          return success({
            order: {
              id: order.id,
              status: SalesOrderStatus.CONFIRMED,
              invoiceStatus,
            },
          });
        },
      );
    } catch (error) {
      logger.error("Failed to confirm sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
