/**
 * Sales Order Line Add Repository
 */

import "server-only";

import { and, desc, eq } from "drizzle-orm";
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

import { salesOrderLines } from "../../../../db";
import { scopedTranslation } from "../../../../i18n";
import { resolveUnitPrice } from "../../../../pricing";
import {
  insertOrderLines,
  refreshOrderTotals,
  validSalesReferences,
  withDraftOrder,
} from "../../../shared";
import type {
  SalesOrderLineAddRequestOutput,
  SalesOrderLineAddResponseOutput,
} from "./definition";

export class SalesOrderLineAddRepository {
  static async addLine(
    orderId: string,
    userId: string,
    data: SalesOrderLineAddRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderLineAddResponseOutput>> {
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
          if (
            !(await validSalesReferences(tx, order.companyId, userId, {
              productIds: [data.productId],
            }))
          ) {
            return fail({
              message: t("errors.invalidReference"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          // No price typed: the pricelist (or the list price) decides.
          let unitPrice = data.unitPrice;
          if (unitPrice === undefined && data.productId) {
            const resolved = await resolveUnitPrice(tx, {
              companyId: order.companyId,
              userId,
              partnerId: order.partnerId,
              pricelistId: order.pricelistId,
              productId: data.productId,
              quantity: data.quantity,
              currency: order.currency,
            });
            unitPrice = resolved?.unitPrice;
          }
          if (unitPrice === undefined) {
            return fail({
              message: t("errors.invalidLine"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const [last] = await tx
            .select({ sortOrder: salesOrderLines.sortOrder })
            .from(salesOrderLines)
            .where(eq(salesOrderLines.orderId, order.id))
            .orderBy(desc(salesOrderLines.sortOrder))
            .limit(1);
          const sortOrder = (last?.sortOrder ?? -1) + 1;
          const inserted = await insertOrderLines(
            tx,
            order.id,
            order.currency,
            [{ ...data, unitPrice }],
            sortOrder,
          );
          if (!inserted) {
            return fail({
              message: t("errors.invalidLine"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const [line] = await tx
            .select({ id: salesOrderLines.id })
            .from(salesOrderLines)
            .where(
              and(
                eq(salesOrderLines.orderId, order.id),
                eq(salesOrderLines.sortOrder, sortOrder),
              ),
            )
            .limit(1);
          const totals = await refreshOrderTotals(tx, order.id);
          if (!line) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          return success({ order: { lineId: line.id, ...totals } });
        },
      );
    } catch (error) {
      logger.error("Failed to add sales order line", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
