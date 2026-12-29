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
import { isoDay } from "@/expenses/shared/endpoint-basics";

import { fleetVehicles } from "../db";
import {
  companyAssetExists,
  loadTravelCompany,
  toCents,
  travelFail,
} from "../shared/company";
import type { FleetVehicleRequest, FleetVehicleResponse } from "./definition";

export class FleetVehicleRepository {
  static async save(
    data: FleetVehicleRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FleetVehicleResponse>> {
    try {
      const company = await loadTravelCompany(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const asset = await companyAssetExists(db, data.companyId, data.assetId);
      if (!asset) {
        return travelFail(
          locale,
          "errors.vehicleInvalid",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const from = isoDay(data.businessUseFrom);
      const to = data.businessUseTo ? isoDay(data.businessUseTo) : null;
      if (to !== null && to < from) {
        return travelFail(
          locale,
          "errors.validation.description",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const now = new Date();
      const values = {
        companyId: data.companyId,
        plate: data.plate.toUpperCase(),
        fuel: data.fuel,
        powerKw: data.powerKw,
        engineCc: data.engineCc ?? null,
        firstRegistration: isoDay(data.firstRegistration),
        annualTaxBaseCents:
          data.annualTaxBase === undefined ? null : toCents(data.annualTaxBase),
        businessUseFrom: from,
        businessUseTo: to,
        updatedByUserId: userId,
        updatedAt: now,
      };
      await db
        .insert(fleetVehicles)
        .values({ assetId: asset.id, ...values })
        .onConflictDoUpdate({ target: fleetVehicles.assetId, set: values });
      logger.info("Fleet vehicle saved", { assetId: asset.id });
      return success({ vehicleName: asset.name, savedAt: now.toISOString() });
    } catch (error) {
      logger.error("Fleet vehicle save failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
