/**
 * Sales Order Update Repository
 * Edits header fields of a DRAFT order; references must stay in the company.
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

import { salesOrders } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { validSalesReferences, withDraftOrder } from "../../shared";
import type {
  SalesOrderUpdateRequestOutput,
  SalesOrderUpdateResponseOutput,
} from "./definition";

export class SalesOrderUpdateRepository {
  static async updateOrder(
    orderId: string,
    userId: string,
    data: SalesOrderUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderUpdateResponseOutput>> {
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
              partnerId: data.partnerId,
              deliveryPartnerId: data.deliveryPartnerId,
              warehouseId: data.warehouseId,
            }))
          ) {
            return fail({
              message: t("errors.invalidReference"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          const [updated] = await tx
            .update(salesOrders)
            .set({
              ...(data.partnerId ? { partnerId: data.partnerId } : {}),
              ...(data.deliveryPartnerId !== undefined
                ? { deliveryPartnerId: data.deliveryPartnerId }
                : {}),
              ...(data.warehouseId !== undefined
                ? { warehouseId: data.warehouseId }
                : {}),
              ...(data.commitmentDate !== undefined
                ? { commitmentDate: data.commitmentDate }
                : {}),
              ...(data.paymentTermsDays !== undefined
                ? { paymentTermsDays: data.paymentTermsDays }
                : {}),
              ...(data.customerReference !== undefined
                ? { customerReference: data.customerReference || null }
                : {}),
              ...(data.notes !== undefined
                ? { notes: data.notes || null }
                : {}),
              updatedAt: new Date(),
            })
            .where(eq(salesOrders.id, order.id))
            .returning();
          if (!updated) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          return success({
            order: {
              id: updated.id,
              orderNumber: updated.orderNumber,
              status: updated.status,
              paymentTermsDays: updated.paymentTermsDays,
            },
          });
        },
      );
    } catch (error) {
      logger.error("Failed to update sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
