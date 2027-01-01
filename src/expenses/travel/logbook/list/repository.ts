import "server-only";

import { and, asc, desc, eq, gte, lte, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { fixedAssets } from "@/assets/db";
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import { fleetVehicles, vehicleTrips } from "../../db";
import { TripPurpose } from "../../enum";
import {
  isTravelFinance,
  loadTravelCompany,
  ownEmployeeId,
  readVehicle,
  travelFail,
} from "../../shared/company";
import { summarizeLogbook } from "../shared/book";
import {
  openInBook,
  readCountedDrives,
  readDriveHistory,
} from "../shared/drive";
import type {
  VehicleLogbookRequest,
  VehicleLogbookResponse,
} from "./definition";

/** More drives than a car has in its life with one company. */
const TRIP_LIMIT = 10_000;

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
      const cars = data.vehicleId
        ? []
        : await db
            .select()
            .from(fleetVehicles)
            .where(eq(fleetVehicles.companyId, data.companyId))
            .orderBy(asc(fleetVehicles.name), asc(fleetVehicles.plate));
      const allDrives = Map.groupBy(
        cars.length > 0
          ? await readCountedDrives(db, { companyId: data.companyId })
          : [],
        ({ vehicleId }) => vehicleId,
      );
      const vehicles = cars.map((row) => {
        const drives = allDrives.get(row.id) ?? [];
        const open = openInBook(drives, row.firstOdometer);
        return {
          id: row.id,
          name: row.name,
          plate: row.plate,
          ownership: row.ownership,
          tripCount: drives.length,
          lastOdometer: open.lastReading ?? null,
          open: open.count,
        };
      });
      const car = data.vehicleId
        ? await readVehicle(db, data.companyId, data.vehicleId)
        : null;
      if (data.vehicleId && !car) {
        return travelFail(
          locale,
          "errors.vehicleInvalid",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const [asset] = car?.assetId
        ? await db
            .select({ name: fixedAssets.name })
            .from(fixedAssets)
            .where(eq(fixedAssets.id, car.assetId))
        : [];
      const filters: SQL[] = [eq(vehicleTrips.companyId, data.companyId)];
      if (data.from) {
        filters.push(gte(vehicleTrips.tripDate, isoDay(data.from)));
      }
      if (data.to) {
        filters.push(lte(vehicleTrips.tripDate, isoDay(data.to)));
      }
      const rows = car
        ? await db
            .select({
              trip: vehicleTrips,
              driverName: hrEmployees.name,
              enteredByName: users.privateName,
            })
            .from(vehicleTrips)
            .leftJoin(
              hrEmployees,
              eq(hrEmployees.id, vehicleTrips.driverEmployeeId),
            )
            .leftJoin(users, eq(users.id, vehicleTrips.createdByUserId))
            .where(and(eq(vehicleTrips.vehicleId, car.id), ...filters))
            .orderBy(
              desc(vehicleTrips.tripDate),
              desc(vehicleTrips.odometerStart),
            )
            .limit(TRIP_LIMIT)
        : [];
      const history = car
        ? await readDriveHistory(db, { vehicleId: car.id })
        : undefined;
      // The chosen period only hides drives: what is next on the odometer is
      // decided among all drives of the car.
      const open = openInBook(
        car ? await readCountedDrives(db, { vehicleId: car.id }) : [],
        car?.firstOdometer ?? null,
      );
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
        car: car && { ...car, assetName: asset?.name ?? null },
        canManageCars: isTravelFinance(company.data.member.role),
        currency: company.data.currency,
        trips: rows.map(({ trip, driverName, enteredByName }) => ({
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
          fits: !open.misfits.has(trip.id),
          enteredAt: trip.createdAt.toISOString(),
          enteredByName,
          history: history?.get(trip.id) ?? [],
        })),
        lastOdometer: open.lastReading ?? null,
        businessKm: summary.businessKm,
        privateKm: summary.privateKm,
        businessShareBps: summary.businessShareBps,
        fuelCostCents: summary.fuelCostCents,
        consumptionPer100KmCenti: summary.consumptionPer100KmCenti,
        gaps: open.gaps.filter(
          ({ before, after }) =>
            !(data.from || data.to) ||
            [before, after].some((drive) => drive && shown.has(drive.id)),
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
