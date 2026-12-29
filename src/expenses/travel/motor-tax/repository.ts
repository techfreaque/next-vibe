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

import { fixedAssets } from "@/assets/db";

import { fleetVehicles } from "../db";
import { VehicleFuel } from "../enum";
import {
  computeMotorTax,
  type MotorTaxVehicleInput,
} from "../shared/calculator";
import { loadTravelCompany, toCents, travelFail } from "../shared/company";
import type { FuelKey } from "../shared/country-rules";
import type { MotorTaxRequest, MotorTaxResponse } from "./definition";

const FUEL_KEYS: Record<
  (typeof VehicleFuel)[keyof typeof VehicleFuel],
  FuelKey
> = {
  [VehicleFuel.PETROL]: "PETROL",
  [VehicleFuel.DIESEL]: "DIESEL",
  [VehicleFuel.HYBRID]: "HYBRID",
  [VehicleFuel.PLUG_IN_HYBRID]: "PLUG_IN_HYBRID",
  [VehicleFuel.ELECTRIC]: "ELECTRIC",
  [VehicleFuel.GAS]: "GAS",
};

export class MotorTaxRepository {
  static async calculate(
    data: MotorTaxRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MotorTaxResponse>> {
    try {
      const company = await loadTravelCompany(
        userId,
        data.companyId,
        null,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const rules = company.data.profile.motorTax;
      if (!rules) {
        return travelFail(
          locale,
          "errors.motorTaxNotFiled",
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const rows = await db
        .select({ vehicle: fleetVehicles, name: fixedAssets.name })
        .from(fleetVehicles)
        .innerJoin(fixedAssets, eq(fixedAssets.id, fleetVehicles.assetId))
        .where(eq(fleetVehicles.companyId, data.companyId));
      const vehicles: MotorTaxVehicleInput[] = rows.map(
        ({ vehicle, name }) => ({
          assetId: vehicle.assetId,
          name,
          plate: vehicle.plate,
          fuel: FUEL_KEYS[vehicle.fuel],
          firstRegistration: vehicle.firstRegistration,
          businessUseFrom: vehicle.businessUseFrom,
          businessUseTo: vehicle.businessUseTo,
          annualTaxBaseCents: vehicle.annualTaxBaseCents,
        }),
      );
      const result = computeMotorTax(rules, data.taxYear, vehicles);
      const advancesPaidCents = toCents(data.advancesPaid);
      return success({
        profileId: company.data.profile.id,
        legalBasis: rules.legalBasis,
        currency: company.data.currency,
        rows: result.rows,
        totalCents: result.totalCents,
        advancesPaidCents,
        balanceCents: result.totalCents - advancesPaidCents,
        dueDate: result.dueDate,
        nextYearFrequency: result.nextYearFrequency,
        nextYearInstalments: result.nextYearInstalments,
      });
    } catch (error) {
      logger.error("Motor tax worksheet failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
