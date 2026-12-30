import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { vehicleTrips } from "../../../db";
import { TravelTransport, TripPurpose } from "../../../enum";
import { travelFail } from "../../../shared/company";
import { loadOrderAccess, toOrderRow } from "../../shared/order";
import type {
  TravelOrderGetResponse,
  TravelOrderGetUrlParams,
} from "./definition";

export class TravelOrderGetRepository {
  static async get(
    { orderId }: TravelOrderGetUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderGetResponse>> {
    try {
      const access = await loadOrderAccess(db, orderId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { order, employeeName, company } = access.data;
      const [logged] =
        order.transport === TravelTransport.COMPANY_VEHICLE &&
        order.vehicleAssetId
          ? await db
              .select({
                km: sql<
                  number | null
                >`sum(${vehicleTrips.odometerEnd} - ${vehicleTrips.odometerStart})`.mapWith(
                  Number,
                ),
              })
              .from(vehicleTrips)
              .where(
                and(
                  eq(vehicleTrips.travelOrderId, order.id),
                  eq(vehicleTrips.companyId, order.companyId),
                  eq(vehicleTrips.vehicleAssetId, order.vehicleAssetId),
                  eq(vehicleTrips.purpose, TripPurpose.BUSINESS),
                ),
              )
          : [];
      return success({
        ...toOrderRow(order, employeeName, company.country, access.data),
        companyId: order.companyId,
        decisionNote: order.decisionNote,
        vehicleAssetId: order.vehicleAssetId,
        loggedDistanceKm: logged?.km ?? null,
      });
    } catch (error) {
      logger.error("Travel order read failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
