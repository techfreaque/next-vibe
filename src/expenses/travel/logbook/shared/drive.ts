/**
 * One drive on the server: who may correct it, whether what was entered can
 * stand in the book, and what the book says about its readings.
 */

import "server-only";

import { and, asc, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { z } from "zod";

import { CompanyMemberRole } from "@/companies/enum";
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import {
  type FleetVehicle,
  fleetVehicles,
  travelOrders,
  type TripFieldChange,
  type VehicleTrip,
  vehicleTripChanges,
  vehicleTrips,
} from "../../db";
import { TripChangeKind, TripPurpose } from "../../enum";
import { loadOrderAccess } from "../../orders/shared/order";
import {
  isTravelFinance,
  loadTravelCompany,
  ownEmployeeId,
  toCents,
  type TravelCompany,
  travelFail,
  type TravelReader,
} from "../../shared/company";
import type { VehicleTripAddRequest } from "../add/definition";
import {
  type BookDrive,
  enterDrive,
  type Entry,
  latestDriveDay,
  missingInDrive,
  readBook,
} from "./book";
import type { driveHistorySchema, LogbookGap } from "./drive-fields";
import type { OWN_REASONS } from "./history-text";
import { entryProblemText } from "./problem-text";
import { matchesTravelDrive } from "./trip-order";

type CountedDrive = BookDrive &
  Pick<
    VehicleTrip,
    "vehicleId" | "travelOrderId" | "purpose" | "occasion" | "driverEmployeeId"
  >;

/** The drives that count, of one car or of all cars of a company. */
export async function readCountedDrives(
  reader: TravelReader,
  of: { vehicleId: string } | { companyId: string },
): Promise<CountedDrive[]> {
  return reader
    .select({
      id: vehicleTrips.id,
      vehicleId: vehicleTrips.vehicleId,
      travelOrderId: vehicleTrips.travelOrderId,
      tripDate: vehicleTrips.tripDate,
      odometerStart: vehicleTrips.odometerStart,
      odometerEnd: vehicleTrips.odometerEnd,
      purpose: vehicleTrips.purpose,
      occasion: vehicleTrips.occasion,
      driverEmployeeId: vehicleTrips.driverEmployeeId,
    })
    .from(vehicleTrips)
    .where(
      and(
        "vehicleId" in of
          ? eq(vehicleTrips.vehicleId, of.vehicleId)
          : eq(vehicleTrips.companyId, of.companyId),
        isNull(vehicleTrips.cancelledAt),
      ),
    );
}

const named = (drive: BookDrive | undefined): LogbookGap["before"] =>
  drive ? { id: drive.id, tripDate: drive.tripDate } : null;

/** What a car's book still has to clear up. */
export function openInBook(
  drives: readonly CountedDrive[],
  beginsAt: number | null,
): {
  gaps: LogbookGap[];
  misfits: ReadonlySet<string>;
  lastReading: number | undefined;
  /** Gaps, drives out of line and drives a tax office would ask about. */
  count: number;
} {
  const { gaps, misfits, lastReading } = readBook(drives, beginsAt);
  return {
    gaps: gaps.map(({ fromKm, toKm, before, after }) => ({
      fromKm,
      toKm,
      before: named(before),
      after: named(after),
    })),
    misfits: new Set(misfits.map(({ id }) => id)),
    lastReading,
    count:
      gaps.length +
      misfits.length +
      drives.filter(
        ({ purpose, occasion, driverEmployeeId }) =>
          missingInDrive({
            business: purpose === TripPurpose.BUSINESS,
            occasion,
            driver: driverEmployeeId,
          }).length > 0,
      ).length,
  };
}

/** Every change to drives, oldest first, by drive. */
export async function readDriveHistory(
  reader: TravelReader,
  of: { tripId: string } | { vehicleId: string },
): Promise<Map<string, z.output<typeof driveHistorySchema>>> {
  const rows = await reader
    .select({ change: vehicleTripChanges, byName: users.privateName })
    .from(vehicleTripChanges)
    .innerJoin(vehicleTrips, eq(vehicleTrips.id, vehicleTripChanges.tripId))
    .leftJoin(users, eq(users.id, vehicleTripChanges.changedByUserId))
    .where(
      "tripId" in of
        ? eq(vehicleTripChanges.tripId, of.tripId)
        : eq(vehicleTrips.vehicleId, of.vehicleId),
    )
    .orderBy(asc(vehicleTripChanges.changedAt));
  const byTrip = new Map<string, z.output<typeof driveHistorySchema>>();
  for (const { change, byName } of rows) {
    byTrip.set(change.tripId, [
      ...(byTrip.get(change.tripId) ?? []),
      {
        id: change.id,
        kind: change.kind,
        reason: change.reason,
        byName,
        at: change.changedAt.toISOString(),
        changes: change.changes,
      },
    ]);
  }
  return byTrip;
}

/** One writer at a time per car: every place in its book depends on the others. */
export async function lockCar(
  tx: TravelReader,
  vehicleId: string,
): Promise<void> {
  await tx
    .select({ id: fleetVehicles.id })
    .from(fleetVehicles)
    .where(eq(fleetVehicles.id, vehicleId))
    .for("update");
}

export interface DriveAccess {
  trip: VehicleTrip;
  driverName: string | null;
  orderNumber: string | null;
  company: TravelCompany;
  /** Whoever entered it, whoever drove, and finance. */
  canChange: boolean;
}

export async function loadDrive(
  reader: TravelReader,
  tripId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<DriveAccess>> {
  const notFound = (): ResponseType<DriveAccess> =>
    travelFail(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  const [row] = await reader
    .select({
      trip: vehicleTrips,
      driverName: hrEmployees.name,
      orderNumber: travelOrders.orderNumber,
    })
    .from(vehicleTrips)
    .leftJoin(hrEmployees, eq(hrEmployees.id, vehicleTrips.driverEmployeeId))
    .leftJoin(travelOrders, eq(travelOrders.id, vehicleTrips.travelOrderId))
    .where(eq(vehicleTrips.id, tripId));
  if (!row) {
    return notFound();
  }
  const company = await loadTravelCompany(
    userId,
    row.trip.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!company.success) {
    // Not a member: the drive does not exist for this caller.
    return company.errorType === ErrorResponseTypes.FORBIDDEN
      ? notFound()
      : company;
  }
  const { role } = company.data.member;
  const drove =
    row.trip.driverEmployeeId !== null &&
    (await ownEmployeeId(reader, row.trip.companyId, userId)) ===
      row.trip.driverEmployeeId;
  return success({
    ...row,
    company: company.data,
    canChange:
      row.trip.cancelledAt === null &&
      (isTravelFinance(role) ||
        (role === CompanyMemberRole.MEMBER &&
          (drove || row.trip.createdByUserId === userId))),
  });
}

/** Loads the drive to correct or cancel it. Its car stays locked until the end. */
export async function loadDriveForChange(
  tx: TravelReader,
  tripId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<DriveAccess>> {
  const [found] = await tx
    .select({ vehicleId: vehicleTrips.vehicleId })
    .from(vehicleTrips)
    .where(eq(vehicleTrips.id, tripId));
  if (found) {
    await lockCar(tx, found.vehicleId);
  }
  const access = await loadDrive(tx, tripId, userId, logger, locale);
  if (!access.success || access.data.canChange) {
    return access;
  }
  return access.data.trip.cancelledAt
    ? travelFail(locale, "errors.driveCancelled", ErrorResponseTypes.CONFLICT)
    : travelFail(locale, "errors.notYourDrive", ErrorResponseTypes.FORBIDDEN);
}

export type DriveRequest = Omit<
  VehicleTripAddRequest,
  "companyId" | "vehicleId"
>;

/** The drive whose readings changed with another one. */
type OtherDrive = NonNullable<
  Extract<Entry<CountedDrive>, { ok: true }>["other"]
>;

/** Checks what was entered about a drive: the values to store. */
export async function planDrive(
  reader: TravelReader,
  car: FleetVehicle,
  data: DriveRequest,
  saved: VehicleTrip | undefined,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<{
    values: Pick<
      VehicleTrip,
      | "driverEmployeeId"
      | "travelOrderId"
      | "tripDate"
      | "odometerStart"
      | "odometerEnd"
      | "purpose"
      | "route"
      | "occasion"
      | "fuelLitresMilli"
      | "fuelCostCents"
    >;
    driverName: string | null;
    orderNumber: string | null;
    other: OtherDrive | undefined;
  }>
> {
  const { companyId } = car;
  if (data.purpose === TripPurpose.BUSINESS && !data.route) {
    return travelFail(
      locale,
      "entry.missingRoute",
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }
  const [driver] = data.driverEmployeeId
    ? await reader
        .select({ name: hrEmployees.name })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.id, data.driverEmployeeId),
            eq(hrEmployees.companyId, companyId),
          ),
        )
    : [];
  if (data.driverEmployeeId && !driver) {
    return travelFail(
      locale,
      "errors.employeeInvalid",
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }
  const tripDate = isoDay(data.tripDate);
  let orderNumber: string | null = null;
  if (data.travelOrderId) {
    const access = await loadOrderAccess(
      reader,
      data.travelOrderId,
      userId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    const { order } = access.data;
    const wrongCompany = order.companyId !== companyId;
    if (
      wrongCompany ||
      !matchesTravelDrive(
        {
          ...order,
          departAt: isoDay(order.departAt),
          returnAt: isoDay(order.returnAt),
        },
        { ...data, vehicleId: car.id, tripDate },
      )
    ) {
      return travelFail(
        locale,
        wrongCompany ? "errors.orderInvalid" : "trip.orderIneligible",
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    ({ orderNumber } = order);
  }
  // A drive from before this rule keeps its readings while something else is added.
  const entry: Entry<CountedDrive> =
    saved &&
    saved.tripDate === tripDate &&
    saved.odometerStart === data.odometerStart &&
    saved.odometerEnd === data.odometerEnd &&
    !data.insideTripId
      ? {
          ok: true,
          odometerStart: saved.odometerStart,
          odometerEnd: saved.odometerEnd,
        }
      : enterDrive(
          await readCountedDrives(reader, { vehicleId: car.id }),
          car.firstOdometer,
          {
            id: saved?.id,
            tripDate,
            odometerStart: data.odometerStart,
            odometerEnd: data.odometerEnd,
            km: data.km,
            insideTripId: data.insideTripId,
          },
          latestDriveDay(),
        );
  if (!entry.ok) {
    const { key, params } = entryProblemText(entry.problem, locale);
    return travelFail(locale, key, ErrorResponseTypes.VALIDATION_ERROR, params);
  }
  return success({
    values: {
      driverEmployeeId: data.driverEmployeeId ?? null,
      travelOrderId: data.travelOrderId ?? null,
      tripDate,
      odometerStart: entry.odometerStart,
      odometerEnd: entry.odometerEnd,
      purpose: data.purpose,
      route: data.route ?? "",
      occasion: data.occasion || null,
      fuelLitresMilli: Math.round((data.fuelLitres ?? 0) * 1000),
      fuelCostCents: toCents(data.fuelCost),
    },
    driverName: driver?.name ?? null,
    orderNumber,
    other: entry.other,
  });
}

/**
 * What a new or corrected drive moves with it: the readings of the other
 * drive, which say so in their history, and the beginning of the book.
 */
export async function moveAround(
  tx: DbTransaction,
  car: FleetVehicle,
  start: number,
  other: OtherDrive | undefined,
  reason: (typeof OWN_REASONS)["split" | "moved"],
  userId: string,
): Promise<void> {
  if (car.firstOdometer !== null && start < car.firstOdometer) {
    await tx
      .update(fleetVehicles)
      .set({ firstOdometer: start })
      .where(eq(fleetVehicles.id, car.id));
  }
  if (!other) {
    return;
  }
  const { drive, odometerStart, odometerEnd } = other;
  const changes: TripFieldChange[] = [
    { field: "odometerStart" as const, to: odometerStart },
    { field: "odometerEnd" as const, to: odometerEnd },
  ]
    .filter(({ field, to }) => drive[field] !== to)
    .map(({ field, to }) => ({
      field,
      from: String(drive[field]),
      to: String(to),
    }));
  await tx
    .update(vehicleTrips)
    .set({ odometerStart, odometerEnd })
    .where(eq(vehicleTrips.id, drive.id));
  await tx.insert(vehicleTripChanges).values({
    tripId: drive.id,
    kind: TripChangeKind.CORRECTED,
    reason,
    changes,
    changedByUserId: userId,
  });
}
