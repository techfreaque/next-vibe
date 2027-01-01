import "server-only";

import { asc, eq } from "drizzle-orm";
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

import { travelOrders, vehicleTripChanges } from "../../../db";
import { carName } from "../../../shared/car-name";
import { readVehicle, travelFail } from "../../../shared/company";
import { loadDrive, logbookFindings, readCarDrives } from "../../shared/drive";
import type {
  VehicleTripGetResponse,
  VehicleTripGetUrlParams,
} from "./definition";

export class VehicleTripGetRepository {
  static async get(
    { tripId }: VehicleTripGetUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VehicleTripGetResponse>> {
    try {
      const access = await loadDrive(db, tripId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { trip, driverName, company, canChange } = access.data;
      const [vehicle, [travelOrder], [enteredBy], history] = await Promise.all([
        readVehicle(db, trip.companyId, trip.vehicleId),
        trip.travelOrderId
          ? db
              .select({
                id: travelOrders.id,
                orderNumber: travelOrders.orderNumber,
                destination: travelOrders.destination,
              })
              .from(travelOrders)
              .where(eq(travelOrders.id, trip.travelOrderId))
          : [],
        trip.createdByUserId
          ? db
              .select({ name: users.privateName })
              .from(users)
              .where(eq(users.id, trip.createdByUserId))
          : [],
        db
          .select({
            change: vehicleTripChanges,
            byName: users.privateName,
          })
          .from(vehicleTripChanges)
          .leftJoin(users, eq(users.id, vehicleTripChanges.changedByUserId))
          .where(eq(vehicleTripChanges.tripId, trip.id))
          .orderBy(asc(vehicleTripChanges.changedAt)),
      ]);
      return success({
        id: trip.id,
        companyId: trip.companyId,
        vehicleId: trip.vehicleId,
        vehicleName: vehicle ? carName(vehicle) : "",
        tripDate: trip.tripDate,
        route: trip.route,
        occasion: trip.occasion,
        purpose: trip.purpose,
        odometerStart: trip.odometerStart,
        odometerEnd: trip.odometerEnd,
        driverEmployeeId: trip.driverEmployeeId,
        driverName,
        travelOrder: travelOrder ?? null,
        fuelLitres: trip.fuelLitresMilli / 1000,
        fuelCost: trip.fuelCostCents / 100,
        currency: company.currency,
        cancelled: trip.cancelledAt !== null,
        canChange,
        findings: logbookFindings(
          vehicle ? await readCarDrives(db, vehicle) : [],
        ).filter((finding) =>
          [finding.trip.id, finding.other.id].includes(trip.id),
        ),
        enteredByName: enteredBy?.name ?? null,
        enteredAt: trip.createdAt.toISOString(),
        history: history.map(({ change, byName }) => ({
          id: change.id,
          kind: change.kind,
          reason: change.reason,
          byName,
          at: change.changedAt.toISOString(),
          changes: change.changes,
        })),
      });
    } catch (error) {
      logger.error("Vehicle trip read failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
