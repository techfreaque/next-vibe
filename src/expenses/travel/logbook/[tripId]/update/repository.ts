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

import {
  type TripFieldChange,
  type VehicleTrip,
  vehicleTripChanges,
  vehicleTrips,
} from "../../../db";
import { TripChangeKind, type TripField, TripFields } from "../../../enum";
import { readVehicle, travelFail } from "../../../shared/company";
import { loadDriveForChange, planDrive } from "../../shared/drive";
import type {
  VehicleTripUpdateRequest,
  VehicleTripUpdateResponse,
  VehicleTripUpdateUrlParams,
} from "./definition";

/** The values of a drive as the history shows them. */
function readable(
  trip: Pick<
    VehicleTrip,
    | "tripDate"
    | "route"
    | "occasion"
    | "purpose"
    | "odometerStart"
    | "odometerEnd"
    | "fuelLitresMilli"
    | "fuelCostCents"
  >,
  driverName: string | null,
  orderNumber: string | null,
): Record<TripField, string | null> {
  return {
    tripDate: trip.tripDate,
    route: trip.route,
    occasion: trip.occasion,
    purpose: trip.purpose,
    odometerStart: String(trip.odometerStart),
    odometerEnd: String(trip.odometerEnd),
    driver: driverName,
    travelOrder: orderNumber,
    fuelLitres: String(trip.fuelLitresMilli / 1000),
    fuelCost: (trip.fuelCostCents / 100).toFixed(2),
  };
}

export class VehicleTripUpdateRepository {
  /** Corrects a drive and keeps what it said before, with the reason. */
  static async update(
    data: VehicleTripUpdateRequest,
    { tripId }: VehicleTripUpdateUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VehicleTripUpdateResponse>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadDriveForChange(
          tx,
          tripId,
          userId,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        const { trip, driverName, orderNumber } = access.data;
        const car = await readVehicle(tx, trip.companyId, trip.vehicleId);
        if (!car) {
          return travelFail(
            locale,
            "errors.vehicleInvalid",
            ErrorResponseTypes.NOT_FOUND,
          );
        }
        const plan = await planDrive(
          tx,
          car,
          data,
          tripId,
          userId,
          logger,
          locale,
        );
        if (!plan.success) {
          return plan;
        }
        const { values } = plan.data;
        const before = readable(trip, driverName, orderNumber);
        const after = readable(
          values,
          plan.data.driverName,
          plan.data.orderNumber,
        );
        const changes: TripFieldChange[] = TripFields.filter(
          (field) => before[field] !== after[field],
        ).map((field) => ({ field, from: before[field], to: after[field] }));
        if (changes.length === 0) {
          return travelFail(
            locale,
            "errors.nothingChanged",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        await tx
          .update(vehicleTrips)
          .set(values)
          .where(eq(vehicleTrips.id, tripId));
        await tx.insert(vehicleTripChanges).values({
          tripId,
          kind: TripChangeKind.CORRECTED,
          reason: data.changeReason,
          changes,
          changedByUserId: userId,
        });
        logger.info("Vehicle trip corrected", { tripId });
        return success({
          changedTripId: tripId,
          travelOrderIds: [trip.travelOrderId, values.travelOrderId].filter(
            (id) => id !== null,
          ),
        });
      });
    } catch (error) {
      logger.error("Vehicle trip correction failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
