import "server-only";

import { and, asc, eq, gte, lte, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import { fleetVehicles, vehicleTrips } from "../../db";
import { LogbookIssue, TripPurpose } from "../../enum";
import { summarizeLogbook } from "../../shared/calculator";
import {
  companyAssetExists,
  loadTravelCompany,
  travelFail,
} from "../../shared/company";
import type {
  VehicleLogbookRequest,
  VehicleLogbookResponse,
} from "./definition";

const TRIP_LIMIT = 2000;

export class VehicleLogbookRepository {
  static async list(
    data: VehicleLogbookRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VehicleLogbookResponse>> {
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
      const asset = await companyAssetExists(
        db,
        data.companyId,
        data.vehicleAssetId,
      );
      if (!asset) {
        return travelFail(
          locale,
          "errors.vehicleInvalid",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const [vehicle] = await db
        .select({ plate: fleetVehicles.plate })
        .from(fleetVehicles)
        .where(eq(fleetVehicles.assetId, asset.id));
      const filters: SQL[] = [
        eq(vehicleTrips.companyId, data.companyId),
        eq(vehicleTrips.vehicleAssetId, asset.id),
      ];
      if (data.from) {
        filters.push(gte(vehicleTrips.tripDate, isoDay(data.from)));
      }
      if (data.to) {
        filters.push(lte(vehicleTrips.tripDate, isoDay(data.to)));
      }
      const rows = await db
        .select({ trip: vehicleTrips, driverName: hrEmployees.name })
        .from(vehicleTrips)
        .leftJoin(
          hrEmployees,
          eq(hrEmployees.id, vehicleTrips.driverEmployeeId),
        )
        .where(and(...filters))
        .orderBy(asc(vehicleTrips.tripDate), asc(vehicleTrips.odometerStart))
        .limit(TRIP_LIMIT);
      const summary = summarizeLogbook(
        rows.map(({ trip }) => ({
          id: trip.id,
          tripDate: trip.tripDate,
          odometerStart: trip.odometerStart,
          odometerEnd: trip.odometerEnd,
          business: trip.purpose === TripPurpose.BUSINESS,
          fuelLitresMilli: trip.fuelLitresMilli,
          fuelCostCents: trip.fuelCostCents,
        })),
      );
      return success({
        vehicleName: asset.name,
        plate: vehicle?.plate ?? null,
        currency: company.data.currency,
        trips: rows.map(({ trip, driverName }) => ({
          id: trip.id,
          tripDate: trip.tripDate,
          driverName,
          route: trip.route,
          purpose: trip.purpose,
          odometerStart: trip.odometerStart,
          odometerEnd: trip.odometerEnd,
          km: trip.odometerEnd - trip.odometerStart,
          fuelLitresMilli: trip.fuelLitresMilli,
          fuelCostCents: trip.fuelCostCents,
        })),
        businessKm: summary.businessKm,
        privateKm: summary.privateKm,
        businessShareBps: summary.businessShareBps,
        fuelCostCents: summary.fuelCostCents,
        consumptionPer100KmCenti: summary.consumptionPer100KmCenti,
        findings: summary.findings.map((finding) => ({
          ...finding,
          kind: LogbookIssue[finding.kind],
        })),
      });
    } catch (error) {
      logger.error("Vehicle logbook failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
