import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { fixedAssets } from "@/assets/db";
import { CompanyMemberRole } from "@/companies/enum";
import { isoDay } from "@/expenses/shared/endpoint-basics";

import { fleetVehicles } from "../db";
import type { TravelTranslationKey } from "../i18n";
import { readCountedDrives } from "../logbook/shared/drive";
import { carName } from "../shared/car-name";
import {
  loadTravelCompany,
  readVehicle,
  toCents,
  travelFail,
} from "../shared/company";
import type { FleetVehicleRequest, FleetVehicleResponse } from "./definition";

/** Why this asset cannot be the one of the car. */
async function assetProblem(
  data: FleetVehicleRequest,
): Promise<TravelTranslationKey | undefined> {
  if (!data.assetId) {
    return undefined;
  }
  const [asset] = await db
    .select({ carId: fleetVehicles.id })
    .from(fixedAssets)
    .leftJoin(fleetVehicles, eq(fleetVehicles.assetId, fixedAssets.id))
    .where(
      and(
        eq(fixedAssets.id, data.assetId),
        eq(fixedAssets.companyId, data.companyId),
      ),
    );
  if (!asset) {
    return "errors.assetInvalid";
  }
  return asset.carId && asset.carId !== data.vehicleId
    ? "errors.assetTaken"
    : undefined;
}

export class FleetVehicleRepository {
  /** Adds a car, or changes the one named by `vehicleId`. */
  static async save(
    data: FleetVehicleRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FleetVehicleResponse>> {
    const invalid = (
      key: TravelTranslationKey,
    ): ResponseType<FleetVehicleResponse> =>
      travelFail(locale, key, ErrorResponseTypes.VALIDATION_ERROR);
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
      const saved = data.vehicleId
        ? await readVehicle(db, data.companyId, data.vehicleId)
        : null;
      if (data.vehicleId && !saved) {
        return invalid("errors.vehicleInvalid");
      }
      if (
        data.firstOdometer === undefined &&
        (!saved || saved.firstOdometer !== null)
      ) {
        return invalid("errors.firstOdometerRequired");
      }
      // The book begins with its first drive at the latest.
      const earliest = saved
        ? (await readCountedDrives(db, { vehicleId: saved.id })).toSorted(
            (a, b) => a.odometerStart - b.odometerStart,
          )[0]
        : undefined;
      if (
        earliest &&
        data.firstOdometer !== undefined &&
        data.firstOdometer > earliest.odometerStart
      ) {
        return travelFail(
          locale,
          "errors.firstOdometerTooHigh",
          ErrorResponseTypes.VALIDATION_ERROR,
          {
            km: new Intl.NumberFormat(toIntlLocale(locale)).format(
              earliest.odometerStart,
            ),
            date: formatDocDate(earliest.tripDate, locale),
          },
        );
      }
      const from = data.businessUseFrom ? isoDay(data.businessUseFrom) : null;
      const to = data.businessUseTo ? isoDay(data.businessUseTo) : null;
      if (from && to && to < from) {
        return invalid("errors.validation.description");
      }
      const problem = await assetProblem(data);
      if (problem) {
        return invalid(problem);
      }
      const now = new Date();
      const values = {
        companyId: data.companyId,
        name: data.name,
        plate: data.plate.toUpperCase(),
        ownership: data.ownership,
        firstOdometer: data.firstOdometer ?? null,
        firstOdometerOn:
          data.firstOdometer === undefined
            ? null
            : (saved?.firstOdometerOn ?? isoDay(now)),
        assetId: data.assetId ?? null,
        fuel: data.fuel ?? null,
        powerKw: data.powerKw ?? null,
        engineCc: data.engineCc ?? null,
        firstRegistration: data.firstRegistration
          ? isoDay(data.firstRegistration)
          : null,
        annualTaxBaseCents:
          data.annualTaxBase === undefined ? null : toCents(data.annualTaxBase),
        businessUseFrom: from,
        businessUseTo: to,
        updatedByUserId: userId,
        updatedAt: now,
      };
      const [car] = saved
        ? await db
            .update(fleetVehicles)
            .set(values)
            .where(eq(fleetVehicles.id, saved.id))
            .returning()
        : await db.insert(fleetVehicles).values(values).returning();
      if (!car) {
        return travelFail(
          locale,
          "errors.server.description",
          ErrorResponseTypes.INTERNAL_ERROR,
        );
      }
      logger.info("Fleet vehicle saved", { vehicleId: car.id });
      return success({
        id: car.id,
        vehicleName: carName(car),
        savedAt: now.toISOString(),
      });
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
