import "server-only";

import { and, count, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { travelOrders, vehicleTrips } from "../../../db";
import { TravelOrderStatus } from "../../../enum";
import { travelFail } from "../../../shared/company";
import { loadOrderForStep, planTrip, toOrderView } from "../../shared/order";
import type {
  TravelOrderUpdateRequest,
  TravelOrderUpdateResponse,
  TravelOrderUpdateUrlParams,
} from "./definition";

export class TravelOrderUpdateRepository {
  /** A changed trip is a new request: whoever decided has to look again. */
  static async update(
    data: TravelOrderUpdateRequest,
    { orderId }: TravelOrderUpdateUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderUpdateResponse>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadOrderForStep(
          tx,
          orderId,
          "canChange",
          userId,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        const { order, employeeName, company } = access.data;
        const plan = await planTrip(tx, order.companyId, company, data, locale);
        if (!plan.success) {
          return plan;
        }
        if (
          order.vehicleAssetId &&
          plan.data.values.vehicleAssetId !== order.vehicleAssetId
        ) {
          const [logged] = await tx
            .select({ value: count() })
            .from(vehicleTrips)
            .where(
              and(
                eq(vehicleTrips.travelOrderId, orderId),
                eq(vehicleTrips.vehicleAssetId, order.vehicleAssetId),
                isNull(vehicleTrips.cancelledAt),
              ),
            );
          if (logged?.value) {
            return travelFail(
              locale,
              "errors.vehicleHasDrives",
              ErrorResponseTypes.CONFLICT,
            );
          }
        }
        const [updated] = await tx
          .update(travelOrders)
          .set({
            ...plan.data.values,
            status: TravelOrderStatus.REQUESTED,
            decidedByUserId: null,
            decidedAt: null,
            decisionNote: null,
            updatedAt: new Date(),
          })
          .where(eq(travelOrders.id, orderId))
          .returning();
        if (!updated) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        logger.info("Travel order change", { orderId });
        return success({
          order: toOrderView(updated, employeeName, company.country),
        });
      });
    } catch (error) {
      logger.error("Travel order change failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
