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
import { TravelOrderStatus } from "../../../enum";
import { travelFail } from "../../../shared/company";
import { loadOrderForStep, toOrderView } from "../../shared/order";
import type {
  TravelOrderWithdrawResponse,
  TravelOrderWithdrawUrlParams,
} from "./definition";

export class TravelOrderWithdrawRepository {
  static async withdraw(
    { orderId }: TravelOrderWithdrawUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderWithdrawResponse>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadOrderForStep(
          tx,
          orderId,
          "canWithdraw",
          userId,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        const { employeeName, company } = access.data;

        const [updated] = await tx
          .update(travelOrders)
          .set({
            status: TravelOrderStatus.WITHDRAWN,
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
        logger.info("Travel order withdrawal", { orderId });
        return success({
          order: toOrderView(updated, employeeName, company.country),
        });
      });
    } catch (error) {
      logger.error("Travel order withdrawal failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
