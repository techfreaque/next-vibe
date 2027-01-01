/**
 * One drive on the server: who may correct it, whether what was entered can
 * stand in the book, and what the book says about its readings.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { CompanyMemberRole } from "@/companies/enum";
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { hrEmployees } from "@/hr/db";

import { travelOrders, type VehicleTrip, vehicleTrips } from "../../db";
import { LogbookIssue } from "../../enum";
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
import type { LogbookFindingView } from "./drive-fields";
import { checkOdometer, fitToDate } from "./odometer";
import { matchesTravelDrive } from "./trip-order";

/** The drives of a car that count, with what a sentence needs to name one. */
export async function readCarDrives(
  reader: TravelReader,
  vehicleAssetId: string,
): Promise<
  {
    id: string;
    tripDate: string;
    route: string;
    odometerStart: number;
    odometerEnd: number;
  }[]
> {
  return reader
    .select({
      id: vehicleTrips.id,
      tripDate: vehicleTrips.tripDate,
      route: vehicleTrips.route,
      odometerStart: vehicleTrips.odometerStart,
      odometerEnd: vehicleTrips.odometerEnd,
    })
    .from(vehicleTrips)
    .where(
      and(
        eq(vehicleTrips.vehicleAssetId, vehicleAssetId),
        isNull(vehicleTrips.cancelledAt),
      ),
    );
}

/** What does not line up in a car's book, naming both drives. */
export function logbookFindings(
  drives: Awaited<ReturnType<typeof readCarDrives>>,
): LogbookFindingView[] {
  const byId = new Map(
    drives.map(({ id, tripDate, route }) => [id, { id, tripDate, route }]),
  );
  return checkOdometer(drives).flatMap((finding) => {
    const trip = byId.get(finding.tripId);
    const other = byId.get(finding.otherTripId);
    return trip && other
      ? [
          {
            kind: LogbookIssue[finding.kind],
            fromKm: finding.fromKm,
            toKm: finding.toKm,
            trip,
            other,
          },
        ]
      : [];
  });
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

/** Loads the drive to correct or cancel it. It stays locked until the end. */
export async function loadDriveForChange(
  tx: TravelReader,
  tripId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<DriveAccess>> {
  await tx
    .select({ id: vehicleTrips.id })
    .from(vehicleTrips)
    .where(eq(vehicleTrips.id, tripId))
    .for("update");
  const access = await loadDrive(tx, tripId, userId, logger, locale);
  if (!access.success || access.data.canChange) {
    return access;
  }
  return access.data.trip.cancelledAt
    ? travelFail(locale, "errors.driveCancelled", ErrorResponseTypes.CONFLICT)
    : travelFail(locale, "errors.notYourDrive", ErrorResponseTypes.FORBIDDEN);
}

export type DriveRequest = Omit<VehicleTripAddRequest, "companyId">;

/** Checks what was entered about a drive: the values to store. */
export async function planDrive(
  reader: TravelReader,
  companyId: string,
  data: DriveRequest,
  tripId: string | undefined,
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
  }>
> {
  if (data.odometerEnd < data.odometerStart) {
    return travelFail(
      locale,
      "errors.odometerOrder",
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
        { ...data, tripDate },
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
  const { conflict } = fitToDate(
    await readCarDrives(reader, data.vehicleAssetId),
    { ...data, id: tripId, tripDate },
  );
  if (conflict && !data.saveAnyway) {
    const before = conflict.kind === "BEFORE";
    return travelFail(
      locale,
      before ? "errors.driveBefore" : "errors.driveAfter",
      ErrorResponseTypes.VALIDATION_ERROR,
      {
        date: formatDocDate(conflict.with.tripDate, locale),
        km: new Intl.NumberFormat(toIntlLocale(locale)).format(
          before ? conflict.with.odometerEnd : conflict.with.odometerStart,
        ),
      },
    );
  }
  return success({
    values: {
      driverEmployeeId: data.driverEmployeeId ?? null,
      travelOrderId: data.travelOrderId ?? null,
      tripDate,
      odometerStart: data.odometerStart,
      odometerEnd: data.odometerEnd,
      purpose: data.purpose,
      route: data.route,
      occasion: data.occasion || null,
      fuelLitresMilli: Math.round((data.fuelLitres ?? 0) * 1000),
      fuelCostCents: toCents(data.fuelCost),
    },
    driverName: driver?.name ?? null,
    orderNumber,
  });
}
