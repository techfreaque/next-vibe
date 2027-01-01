import "server-only";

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

import { vehicleTrips } from "../../db";
import {
  loadTravelCompany,
  readVehicle,
  travelFail,
} from "../../shared/company";
import { lockCar, moveAround, planDrive } from "../shared/drive";
import { OWN_REASONS } from "../shared/history-text";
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
        // Two drives entered at once are checked against each other.
        await lockCar(tx, data.vehicleId);
        const vehicle = await readVehicle(tx, data.companyId, data.vehicleId);
        if (!vehicle) {
          return travelFail(
            locale,
            "errors.vehicleInvalid",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const plan = await planDrive(
          tx,
          vehicle,
          data,
          undefined,
          userId,
          logger,
          locale,
        );
        if (!plan.success) {
          return plan;
        }
        const [created] = await tx
          .insert(vehicleTrips)
          .values({
            companyId: data.companyId,
            vehicleId: vehicle.id,
            ...plan.data.values,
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
        const { values, other } = plan.data;
        await moveAround(
          tx,
          vehicle,
          values.odometerStart,
          other,
          OWN_REASONS.split,
          userId,
        );
        logger.info("Vehicle trip logged", {
          tripId: created.id,
          vehicleId: vehicle.id,
        });
        return success({
          tripId: created.id,
          tripKm: values.odometerEnd - values.odometerStart,
          other: other
            ? {
                tripDate: other.drive.tripDate,
                km: other.odometerEnd - other.odometerStart,
              }
            : null,
          travelOrderIds: [
            values.travelOrderId,
            other?.drive.travelOrderId ?? null,
          ].filter((id) => id !== null),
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
