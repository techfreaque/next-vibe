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

import { vehicleTripChanges, vehicleTrips } from "../../../db";
import { TripChangeKind } from "../../../enum";
import { travelFail } from "../../../shared/company";
import { loadDriveForChange } from "../../shared/drive";
import type {
  VehicleTripCancelRequest,
  VehicleTripCancelResponse,
  VehicleTripCancelUrlParams,
} from "./definition";

export class VehicleTripCancelRepository {
  /** Takes a drive out of the sums. It stays readable in the book. */
  static async cancel(
    { changeReason }: VehicleTripCancelRequest,
    { tripId }: VehicleTripCancelUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VehicleTripCancelResponse>> {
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
        const { travelOrderId } = access.data.trip;
        const now = new Date();
        await tx
          .update(vehicleTrips)
          .set({ cancelledAt: now })
          .where(eq(vehicleTrips.id, tripId));
        await tx.insert(vehicleTripChanges).values({
          tripId,
          kind: TripChangeKind.CANCELLED,
          reason: changeReason,
          changedByUserId: userId,
          changedAt: now,
        });
        logger.info("Vehicle trip cancelled", { tripId });
        return success({
          changedTripId: tripId,
          travelOrderIds: travelOrderId ? [travelOrderId] : [],
        });
      });
    } catch (error) {
      logger.error("Vehicle trip cancellation failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
