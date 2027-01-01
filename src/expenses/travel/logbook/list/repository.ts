import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNull,
  lte,
  max,
  type SQL,
} from "drizzle-orm";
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
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import { fleetVehicles, vehicleTripChanges, vehicleTrips } from "../../db";
import { TripChangeKind, TripPurpose } from "../../enum";
import {
  companyAssetExists,
  loadTravelCompany,
  ownEmployeeId,
  travelFail,
} from "../../shared/company";
import { logbookFindings, readCarDrives } from "../shared/drive";
import { summarizeLogbook } from "../shared/odometer";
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
      const vehicles = data.vehicleAssetId
        ? []
        : await db
            .select({
              id: fleetVehicles.assetId,
              name: fixedAssets.name,
              plate: fleetVehicles.plate,
              tripCount: count(vehicleTrips.id),
              lastOdometer: max(vehicleTrips.odometerEnd),
            })
            .from(fleetVehicles)
            .leftJoin(
              vehicleTrips,
              and(
                eq(vehicleTrips.vehicleAssetId, fleetVehicles.assetId),
                isNull(vehicleTrips.cancelledAt),
              ),
            )
            .innerJoin(
              fixedAssets,
              and(
                eq(fixedAssets.id, fleetVehicles.assetId),
                eq(fixedAssets.companyId, fleetVehicles.companyId),
              ),
            )
            .where(eq(fleetVehicles.companyId, data.companyId))
            .groupBy(fleetVehicles.assetId, fixedAssets.name)
            .orderBy(asc(fixedAssets.name), asc(fleetVehicles.plate));
      const asset = data.vehicleAssetId
        ? await companyAssetExists(db, data.companyId, data.vehicleAssetId)
        : null;
      if (data.vehicleAssetId && !asset) {
        return travelFail(
          locale,
          "errors.vehicleInvalid",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const [vehicle] = asset
        ? await db
            .select({ plate: fleetVehicles.plate })
            .from(fleetVehicles)
            .where(eq(fleetVehicles.assetId, asset.id))
        : [];
      const filters: SQL[] = [eq(vehicleTrips.companyId, data.companyId)];
      if (data.from) {
        filters.push(gte(vehicleTrips.tripDate, isoDay(data.from)));
      }
      if (data.to) {
        filters.push(lte(vehicleTrips.tripDate, isoDay(data.to)));
      }
      const rows = asset
        ? await db
            .select({ trip: vehicleTrips, driverName: hrEmployees.name })
            .from(vehicleTrips)
            .leftJoin(
              hrEmployees,
              eq(hrEmployees.id, vehicleTrips.driverEmployeeId),
            )
            .where(and(eq(vehicleTrips.vehicleAssetId, asset.id), ...filters))
            .orderBy(
              desc(vehicleTrips.tripDate),
              desc(vehicleTrips.odometerStart),
            )
            .limit(TRIP_LIMIT)
        : [];
      const corrected = new Set(
        asset
          ? (
              await db
                .selectDistinct({ tripId: vehicleTripChanges.tripId })
                .from(vehicleTripChanges)
                .innerJoin(
                  vehicleTrips,
                  eq(vehicleTrips.id, vehicleTripChanges.tripId),
                )
                .where(
                  and(
                    eq(vehicleTrips.vehicleAssetId, asset.id),
                    eq(vehicleTripChanges.kind, TripChangeKind.CORRECTED),
                  ),
                )
            ).map(({ tripId }) => tripId)
          : [],
      );
      // The chosen period only hides trips: what is next on the odometer is
      // decided among all trips of the car.
      const drives = asset ? await readCarDrives(db, asset.id) : [];
      const employeeId = await ownEmployeeId(db, data.companyId, userId);
      const [ownEmployee] = employeeId
        ? await db
            .select({ id: hrEmployees.id, name: hrEmployees.name })
            .from(hrEmployees)
            .where(eq(hrEmployees.id, employeeId))
        : [];
      const shown = new Set(rows.map(({ trip }) => trip.id));
      const summary = summarizeLogbook(
        rows
          .filter(({ trip }) => trip.cancelledAt === null)
          .map(({ trip }) => ({
            id: trip.id,
            odometerStart: trip.odometerStart,
            odometerEnd: trip.odometerEnd,
            business: trip.purpose === TripPurpose.BUSINESS,
            fuelLitresMilli: trip.fuelLitresMilli,
            fuelCostCents: trip.fuelCostCents,
          })),
      );
      return success({
        vehicles,
        ownEmployee: ownEmployee ?? null,
        vehicleName: asset?.name ?? "",
        plate: vehicle?.plate ?? null,
        currency: company.data.currency,
        trips: rows.map(({ trip, driverName }) => ({
          id: trip.id,
          tripDate: trip.tripDate,
          driverName,
          route: trip.route,
          occasion: trip.occasion,
          purpose: trip.purpose,
          odometerStart: trip.odometerStart,
          odometerEnd: trip.odometerEnd,
          km: trip.odometerEnd - trip.odometerStart,
          fuelLitresMilli: trip.fuelLitresMilli,
          fuelCostCents: trip.fuelCostCents,
          cancelled: trip.cancelledAt !== null,
          corrected: corrected.has(trip.id),
        })),
        lastOdometer: drives.length
          ? drives.reduce(
              (last, { odometerEnd }) => Math.max(last, odometerEnd),
              0,
            )
          : null,
        businessKm: summary.businessKm,
        privateKm: summary.privateKm,
        businessShareBps: summary.businessShareBps,
        fuelCostCents: summary.fuelCostCents,
        consumptionPer100KmCenti: summary.consumptionPer100KmCenti,
        findings: logbookFindings(drives).filter(
          ({ trip, other }) => shown.has(trip.id) || shown.has(other.id),
        ),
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
