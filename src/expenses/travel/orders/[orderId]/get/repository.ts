import "server-only";

import { and, asc, eq, inArray, isNotNull, isNull, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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
import { companies, companyMembers } from "@/companies/db";
import { ExpenseReportStatus } from "@/expenses/enum";
import { hrEmployees } from "@/hr/db";

import { fleetVehicles, type TravelOrder, vehicleTrips } from "../../../db";
import { TravelOrderStatus, TravelTransport, TripPurpose } from "../../../enum";
import { TRAVEL_APPROVER_ROLES, travelFail } from "../../../shared/company";
import { loadOrderAccess, orderRights, toOrderRow } from "../../shared/order";
import { calculateOrder, paybackOf } from "../../shared/price";
import { readTripReceipts } from "../../shared/trip-report";
import type {
  TravelOrderGetResponse,
  TravelOrderGetUrlParams,
} from "./definition";

/** Who may decide on the trip: the manager first, then owners and admins. */
async function approversOf(order: TravelOrder): Promise<string[]> {
  const manager = alias(hrEmployees, "travel_manager");
  const [traveller] = await db
    .select({ userId: hrEmployees.userId, managerUserId: manager.userId })
    .from(hrEmployees)
    .leftJoin(manager, eq(manager.id, hrEmployees.managerId))
    .where(eq(hrEmployees.id, order.employeeId));
  const members = await db
    .select({ userId: companyMembers.userId, name: users.privateName })
    .from(companyMembers)
    .innerJoin(users, eq(users.id, companyMembers.userId))
    .where(
      and(
        eq(companyMembers.companyId, order.companyId),
        eq(companyMembers.isActive, true),
        inArray(companyMembers.role, [...TRAVEL_APPROVER_ROLES]),
        traveller?.userId
          ? ne(companyMembers.userId, traveller.userId)
          : undefined,
      ),
    )
    .orderBy(asc(companyMembers.createdAt));
  const managers = traveller?.managerUserId
    ? await db
        .select({ userId: hrEmployees.userId, name: hrEmployees.name })
        .from(hrEmployees)
        .where(
          and(
            eq(hrEmployees.companyId, order.companyId),
            eq(hrEmployees.userId, traveller.managerUserId),
            isNotNull(hrEmployees.userId),
          ),
        )
    : [];
  const names = new Map(
    [...members, ...managers].map(({ userId, name }) => [userId, name]),
  );
  const ids = [traveller?.managerUserId, ...members.map((m) => m.userId)];
  return [...new Set(ids)].flatMap((id) => {
    const name = id ? names.get(id) : undefined;
    return name ? [name] : [];
  });
}

export class TravelOrderGetRepository {
  static async get(
    { orderId }: TravelOrderGetUrlParams,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderGetResponse>> {
    try {
      const access = await loadOrderAccess(db, orderId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { order, employeeName, company, report, own } = access.data;
      const [logged] =
        order.transport === TravelTransport.COMPANY_VEHICLE &&
        order.vehicleAssetId
          ? await db
              .select({
                km: sql<
                  number | null
                >`sum(${vehicleTrips.odometerEnd} - ${vehicleTrips.odometerStart})`.mapWith(
                  Number,
                ),
              })
              .from(vehicleTrips)
              .where(
                and(
                  eq(vehicleTrips.travelOrderId, order.id),
                  eq(vehicleTrips.companyId, order.companyId),
                  eq(vehicleTrips.vehicleAssetId, order.vehicleAssetId),
                  eq(vehicleTrips.purpose, TripPurpose.BUSINESS),
                  isNull(vehicleTrips.cancelledAt),
                ),
              )
          : [];
      const [vehicle] = order.vehicleAssetId
        ? await db
            .select({ name: fixedAssets.name, plate: fleetVehicles.plate })
            .from(fixedAssets)
            .leftJoin(fleetVehicles, eq(fleetVehicles.assetId, fixedAssets.id))
            .where(eq(fixedAssets.id, order.vehicleAssetId))
        : [];
      const [home] = await db
        .select({ city: companies.city })
        .from(companies)
        .where(eq(companies.id, order.companyId));
      const [decider] = order.decidedByUserId
        ? await db
            .select({ name: users.privateName })
            .from(users)
            .where(eq(users.id, order.decidedByUserId))
        : [];
      const calculation = calculateOrder(company, order);
      const payback = paybackOf({
        // The amounts are the stored ones; days of changed rules stay out.
        days:
          calculation.ok &&
          calculation.perDiem.totalCents === order.perDiemCents
            ? calculation.perDiem.days
            : [],
        perDiemCents: order.perDiemCents,
        distanceKm: order.distanceKm,
        mileageCents: order.mileageCents,
        receipts: await readTripReceipts(db, order),
        advanceCents: order.advanceCents,
      });
      return success({
        ...toOrderRow(
          order,
          employeeName,
          company.country,
          report,
          access.data,
        ),
        isOwn: own,
        payback,
        reportStatus: report
          ? report.paidAt
            ? ExpenseReportStatus.PAID
            : report.status
          : null,
        legalBasis: company.profile.travel.legalBasis,
        companyId: order.companyId,
        vehicleName: vehicle
          ? [vehicle.name, vehicle.plate && `(${vehicle.plate})`]
              .filter(Boolean)
              .join(" ")
          : null,
        companyCity: home?.city ?? null,
        meals: {
          breakfasts: order.breakfasts,
          lunches: order.lunches,
          dinners: order.dinners,
        },
        foreignDailyRateCents: order.foreignDailyRateCents,
        approverNames:
          order.status === TravelOrderStatus.REQUESTED
            ? await approversOf(order)
            : [],
        decidedByName: decider?.name ?? null,
        decidedAt: order.decidedAt?.toISOString() ?? null,
        ...orderRights(access.data),
        decisionNote: order.decisionNote,
        loggedDistanceKm: logged?.km ?? null,
      });
    } catch (error) {
      logger.error("Travel order read failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
