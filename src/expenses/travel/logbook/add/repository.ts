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

import { fleetVehicles, vehicleTrips } from "../../db";
import { loadTravelCompany, travelFail } from "../../shared/company";
import { logbookFindings, planDrive, readCarDrives } from "../shared/drive";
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
        const plan = await planDrive(
          tx,
          data.companyId,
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
            vehicleAssetId: vehicle.assetId,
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
        // Km claimed twice count wherever this drive meets another one.
        const finding = logbookFindings(
          await readCarDrives(tx, vehicle.assetId),
        ).find(({ trip, other }) => [trip.id, other.id].includes(created.id));
        logger.info("Vehicle trip logged", {
          tripId: created.id,
          assetId: vehicle.assetId,
        });
        return success({
          tripId: created.id,
          km: data.odometerEnd - data.odometerStart,
          finding: finding ?? null,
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
