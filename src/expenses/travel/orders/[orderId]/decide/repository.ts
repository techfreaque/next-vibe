import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { travelOrders } from "../../../db";
import { TravelDecision, TravelOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { travelFail } from "../../../shared/company";
import { loadOrderAccess, toOrderView } from "../../shared/order";
import type {
  TravelOrderDecideRequest,
  TravelOrderDecideResponse,
  TravelOrderDecideUrlParams,
} from "./definition";

export class TravelOrderDecideRepository {
  static async decide(
    data: TravelOrderDecideRequest,
    urlPathParams: TravelOrderDecideUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderDecideResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        await tx
          .select({ id: travelOrders.id })
          .from(travelOrders)
          .where(eq(travelOrders.id, urlPathParams.orderId))
          .for("update");
        const access = await loadOrderAccess(
          tx,
          urlPathParams.orderId,
          userId,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        const { order } = access.data;
        if (access.data.own) {
          return travelFail(
            locale,
            "errors.ownTrip",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (!access.data.canDecide) {
          return travelFail(
            locale,
            "errors.notApprover",
            ErrorResponseTypes.FORBIDDEN,
          );
        }
        if (order.status !== TravelOrderStatus.REQUESTED) {
          return travelFail(
            locale,
            "errors.wrongStatus",
            ErrorResponseTypes.CONFLICT,
            {
              status: t(order.status),
            },
          );
        }
        const [updated] = await tx
          .update(travelOrders)
          .set({
            status:
              data.decision === TravelDecision.APPROVE
                ? TravelOrderStatus.APPROVED
                : TravelOrderStatus.REJECTED,
            decidedByUserId: userId,
            decidedAt: new Date(),
            decisionNote: data.note ?? null,
            updatedAt: new Date(),
          })
          .where(eq(travelOrders.id, order.id))
          .returning();
        if (!updated) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        logger.info("Travel order decided", {
          orderId: order.id,
          status: updated.status,
        });
        return success({
          order: toOrderView(
            updated,
            access.data.employeeName,
            access.data.company.country,
          ),
        });
      });
    } catch (error) {
      logger.error("Travel order decision failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
