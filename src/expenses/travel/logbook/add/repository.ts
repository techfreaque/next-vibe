import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import { fleetVehicles, vehicleTrips } from "../../db";
import { LogbookIssue } from "../../enum";
import { loadOrderAccess } from "../../orders/shared/order";
import { checkOdometer } from "../../shared/calculator";
import { loadTravelCompany, toCents, travelFail } from "../../shared/company";
import { matchesTravelDrive } from "../trip-order";
import type {
  VehicleTripAddRequest,
  VehicleTripAddResponse,
} from "./definition";

export class VehicleTripAddRepository {
  static async add(
    data: VehicleTripAddRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VehicleTripAddResponse>> {
    try {
      if (data.odometerEnd < data.odometerStart) {
        return travelFail(
          locale,
          "errors.odometerOrder",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const company = await loadTravelCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      return await db.transaction(async (tx) => {
        const [vehicle] = await tx
          .select({ assetId: fleetVehicles.assetId })
          .from(fleetVehicles)
          .where(
            and(
              eq(fleetVehicles.assetId, data.vehicleAssetId),
              eq(fleetVehicles.companyId, data.companyId),
            ),
          )
          .for("update");
        if (!vehicle) {
          return travelFail(
            locale,
            "errors.vehicleNotRegistered",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        if (data.driverEmployeeId) {
          const [driver] = await tx
            .select({ id: hrEmployees.id })
            .from(hrEmployees)
            .where(
              and(
                eq(hrEmployees.id, data.driverEmployeeId),
                eq(hrEmployees.companyId, data.companyId),
              ),
            );
          if (!driver) {
            return travelFail(
              locale,
              "errors.employeeInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }
        const tripDate = isoDay(data.tripDate);
        if (data.travelOrderId) {
          const access = await loadOrderAccess(
            tx,
            data.travelOrderId,
            userId,
            logger,
            locale,
          );
          if (!access.success) {
            return access;
          }
          const { order } = access.data;
          const wrongCompany = order.companyId !== data.companyId;
          if (
            wrongCompany ||
            !matchesTravelDrive(
              {
                ...order,
                departAt: isoDay(order.departAt),
                returnAt: isoDay(order.returnAt),
              },
              { ...data, tripDate },
            )
          ) {
            return travelFail(
              locale,
              wrongCompany ? "errors.orderInvalid" : "trip.orderIneligible",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
        }
        const [created] = await tx
          .insert(vehicleTrips)
          .values({
            companyId: data.companyId,
            vehicleAssetId: vehicle.assetId,
            driverEmployeeId: data.driverEmployeeId ?? null,
            travelOrderId: data.travelOrderId ?? null,
            tripDate,
            odometerStart: data.odometerStart,
            odometerEnd: data.odometerEnd,
            purpose: data.purpose,
            route: data.route,
            fuelLitresMilli: Math.round((data.fuelLitres ?? 0) * 1000),
            fuelCostCents: toCents(data.fuelCost),
            createdByUserId: userId,
          })
          .returning({ id: vehicleTrips.id });
        if (!created) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        const readings = await tx
          .select({
            id: vehicleTrips.id,
            odometerStart: vehicleTrips.odometerStart,
            odometerEnd: vehicleTrips.odometerEnd,
          })
          .from(vehicleTrips)
          .where(eq(vehicleTrips.vehicleAssetId, vehicle.assetId));
        // Km claimed twice count wherever this trip meets another one.
        const found = checkOdometer(readings).find(
          ({ kind, tripId, fromKm, toKm }) =>
            tripId === created.id ||
            (kind === "OVERLAP" &&
              fromKm < data.odometerEnd &&
              toKm > data.odometerStart),
        );
        logger.info("Vehicle trip logged", {
          tripId: created.id,
          assetId: vehicle.assetId,
        });
        return success({
          tripId: created.id,
          km: data.odometerEnd - data.odometerStart,
          finding: found
            ? {
                kind: LogbookIssue[found.kind],
                fromKm: found.fromKm,
                toKm: found.toKm,
              }
            : null,
        });
      });
    } catch (error) {
      logger.error("Vehicle trip log failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
