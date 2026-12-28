/**
 * Sales Order Line Remove Repository
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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
import { refreshOrderTotals, withDraftOrder } from "../../../shared/orders";
import type {
  SalesOrderLineRemoveRequestOutput,
  SalesOrderLineRemoveResponseOutput,
} from "./definition";

export class SalesOrderLineRemoveRepository {
  static async removeLine(
    orderId: string,
    userId: string,
    data: SalesOrderLineRemoveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderLineRemoveResponseOutput>> {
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
          const [removed] = await tx
            .delete(salesOrderLines)
            .where(
              and(
                eq(salesOrderLines.id, data.lineId),
                eq(salesOrderLines.orderId, order.id),
              ),
            )
            .returning({ id: salesOrderLines.id });
          if (!removed) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          return success({ order: await refreshOrderTotals(tx, order.id) });
        },
      );
    } catch (error) {
      logger.error("Failed to remove sales order line", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
