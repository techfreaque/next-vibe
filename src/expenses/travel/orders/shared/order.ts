/**
 * One travel order on the server: number, price, what the endpoints return,
 * and the caller's position towards it (own trip, approver, finance).
 */

import "server-only";

import { eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { expenseReports } from "@/expenses/db";
import { hrEmployees } from "@/hr/db";

import { type TravelOrder, travelOrders } from "../../db";
import {
  TravelOrderStatus,
  TravelTransport,
  type TripDistanceWayDB,
  VehicleOwnership,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { PerDiemResult } from "../../shared/calculator";
import {
  isTravelApprover,
  isTravelFinance,
  loadTravelCompany,
  managesEmployee,
  ownEmployeeId,
  readVehicle,
  toCents,
  type TravelCompany,
  travelFail,
  type TravelReader,
} from "../../shared/company";
import type { TravelOrderRow, TravelOrderView } from "./order-fields";
import {
  calculateOrder,
  type OrderCalculationInput,
  wholeDistance,
} from "./price";
import {
  takesReceipts,
  TRIP_REPORT_COLUMNS,
  type TripReport,
} from "./trip-report";

export interface OrderAccess {
  order: TravelOrder;
  employeeName: string;
  /** The expense report with the trip's receipts. */
  report: TripReport | null;
  company: TravelCompany;
  own: boolean;
  canDecide: boolean;
  isFinance: boolean;
}

export async function loadOrderAccess(
  reader: TravelReader,
  orderId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<OrderAccess>> {
  const [row] = await reader
    .select({
      order: travelOrders,
      employeeName: hrEmployees.name,
      report: TRIP_REPORT_COLUMNS,
    })
    .from(travelOrders)
    .innerJoin(hrEmployees, eq(hrEmployees.id, travelOrders.employeeId))
    .leftJoin(
      expenseReports,
      eq(expenseReports.id, travelOrders.expenseReportId),
    )
    .where(eq(travelOrders.id, orderId))
    .limit(1);
  if (!row) {
    return travelFail(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  }
  const company = await loadTravelCompany(
    userId,
    row.order.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!company.success) {
    // Not a member: the order does not exist for this caller.
    return company.errorType === ErrorResponseTypes.FORBIDDEN
      ? travelFail(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        )
      : company;
  }
  const own =
    (await ownEmployeeId(reader, row.order.companyId, userId)) ===
    row.order.employeeId;
  const isFinance = isTravelFinance(company.data.member.role);
  if (!own && !isFinance) {
    const manager = await managesEmployee(reader, row.order.employeeId, userId);
    if (!manager) {
      return travelFail(
        locale,
        "errors.notFound.description",
        ErrorResponseTypes.NOT_FOUND,
      );
    }
  }
  const canDecide =
    !own &&
    (isTravelApprover(company.data.member.role) ||
      (await managesEmployee(reader, row.order.employeeId, userId)));
  return success({
    order: row.order,
    employeeName: row.employeeName,
    report: row.report,
    company: company.data,
    own,
    canDecide,
    isFinance,
  });
}

/** Next `TRV-YYYY-NNNN`; the caller holds the company row lock. */
export async function nextOrderNumber(
  reader: TravelReader,
  companyId: string,
  year: number,
): Promise<string> {
  const prefix = `TRV-${year}-`;
  const pattern = `^${prefix}([0-9]+)$`;
  const [next] = await reader
    .select({
      value: sql<string>`(coalesce(max(substring(${travelOrders.orderNumber} from ${pattern})::numeric),0)+1)::text`,
    })
    .from(travelOrders)
    .where(eq(travelOrders.companyId, companyId));
  return `${prefix}${(next?.value ?? "1").padStart(4, "0")}`;
}

export function toOrderView(
  order: TravelOrder,
  employeeName: string,
  companyCountry: string,
): TravelOrderView {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    employeeId: order.employeeId,
    employeeName,
    purpose: order.purpose,
    destination: order.destination,
    destinationCountry: order.destinationCountry,
    foreign: order.destinationCountry !== companyCountry,
    departAt: order.departAt.toISOString(),
    returnAt: order.returnAt.toISOString(),
    transport: order.transport,
    distanceKm: order.distanceKm,
    status: order.status,
    currency: order.currency,
    perDiemCents: order.perDiemCents,
    mileageCents: order.mileageCents,
    advanceCents: order.advanceCents,
    expenseReportId: order.expenseReportId,
  };
}

export type TripRequest = Pick<
  OrderCalculationInput,
  "destinationCountry" | "departAt" | "returnAt"
> &
  Pick<
    TravelOrder,
    | "purpose"
    | "destination"
    | "transport"
    | "breakfasts"
    | "lunches"
    | "dinners"
  > & {
    vehicleId?: string;
    distanceKm?: number;
    distanceWay?: (typeof TripDistanceWayDB)[number];
    foreignDailyRate?: number;
    advance: number;
  };

/** Checks what was entered about a trip and prices it: the values to store. */
export async function planTrip(
  reader: TravelReader,
  companyId: string,
  company: TravelCompany,
  data: TripRequest,
  locale: CountryLanguage,
): Promise<
  ResponseType<{
    values: Pick<
      TravelOrder,
      | "purpose"
      | "destination"
      | "destinationCountry"
      | "departAt"
      | "returnAt"
      | "transport"
      | "vehicleId"
      | "distanceKm"
      | "breakfasts"
      | "lunches"
      | "dinners"
      | "foreignDailyRateCents"
      | "advanceCents"
      | "perDiemCents"
      | "mileageCents"
    >;
    days: PerDiemResult["days"];
  }>
> {
  const foreignDailyRateCents =
    data.foreignDailyRate === undefined ? null : toCents(data.foreignDailyRate);
  const byOwnCar = data.transport === TravelTransport.PRIVATE_CAR;
  const facts = {
    destinationCountry: data.destinationCountry,
    departAt: data.departAt,
    returnAt: data.returnAt,
    transport: data.transport,
    distanceKm: byOwnCar ? wholeDistance(data.distanceKm, data.distanceWay) : 0,
    breakfasts: data.breakfasts,
    lunches: data.lunches,
    dinners: data.dinners,
    foreignDailyRateCents,
  };
  if (byOwnCar && facts.distanceKm === 0) {
    return travelFail(
      locale,
      "errors.distanceRequired",
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }
  const calculation = calculateOrder(company, facts);
  if (!calculation.ok) {
    return travelFail(
      locale,
      calculation.key,
      ErrorResponseTypes.VALIDATION_ERROR,
      calculation.params,
    );
  }
  const byCompanyCar = data.transport === TravelTransport.COMPANY_VEHICLE;
  if (byCompanyCar && !data.vehicleId) {
    return travelFail(
      locale,
      "errors.vehicleRequired",
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }
  let vehicleId: string | null = null;
  // Naming the own car is a choice: only its logbook needs to know it.
  if (data.vehicleId && (byCompanyCar || byOwnCar)) {
    const car = await readVehicle(reader, companyId, data.vehicleId);
    if (!car || (car.ownership === VehicleOwnership.PRIVATE) !== byOwnCar) {
      return travelFail(
        locale,
        "errors.vehicleInvalid",
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    vehicleId = car.id;
  }
  return success({
    values: {
      ...facts,
      purpose: data.purpose,
      destination: data.destination,
      vehicleId,
      advanceCents: toCents(data.advance),
      perDiemCents: calculation.perDiem.totalCents,
      mileageCents: calculation.mileageCents,
    },
    days: calculation.perDiem.days,
  });
}

/** Statuses in which the traveller may still change or withdraw the trip. */
const CHANGEABLE: readonly TravelOrder["status"][] = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.APPROVED,
  TravelOrderStatus.REJECTED,
];

/** What the caller may do with the trip. A receipt can also come later. */
export function orderRights({
  order,
  own,
  isFinance,
  company,
  report,
}: OrderAccess): {
  canChange: boolean;
  canWithdraw: boolean;
  canAddReceipt: boolean;
} {
  const worker =
    isFinance || (own && company.member.role === CompanyMemberRole.MEMBER);
  const canChange = worker && CHANGEABLE.includes(order.status);
  const canWithdraw = canChange && order.status !== TravelOrderStatus.REJECTED;
  return {
    canChange,
    canWithdraw,
    canAddReceipt:
      worker &&
      (canWithdraw || order.status === TravelOrderStatus.SETTLED) &&
      takesReceipts(report),
  };
}

/**
 * Loads the trip for writing and refuses a caller who may not take this step.
 * Call it inside a transaction: the trip stays locked until it ends.
 */
export async function loadOrderForStep(
  tx: TravelReader,
  orderId: string,
  step: keyof ReturnType<typeof orderRights>,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<OrderAccess>> {
  await tx
    .select({ id: travelOrders.id })
    .from(travelOrders)
    .where(eq(travelOrders.id, orderId))
    .for("update");
  const access = await loadOrderAccess(tx, orderId, userId, logger, locale);
  if (!access.success || orderRights(access.data)[step]) {
    return access;
  }
  const { own, isFinance, order } = access.data;
  if (!own && !isFinance) {
    return travelFail(
      locale,
      "errors.forbidden.description",
      ErrorResponseTypes.FORBIDDEN,
    );
  }
  const { t } = scopedTranslation.scopedT(locale);
  return travelFail(locale, "errors.wrongStatus", ErrorResponseTypes.CONFLICT, {
    status: t(order.status),
  });
}

/** What the traveller gets back, before the advance is taken off. */
function backCents(order: TravelOrder, report: TripReport | null): number {
  const inReport = toCents(Number(report?.reimbursableTotal ?? 0));
  switch (order.status) {
    case TravelOrderStatus.REJECTED:
    case TravelOrderStatus.WITHDRAWN:
      return 0;
    case TravelOrderStatus.SETTLED:
      // The allowances are lines of the report by now.
      return inReport;
    default:
      return inReport + order.perDiemCents + order.mileageCents;
  }
}

/** The order as a list or record row: what comes back and the caller's next step. */
export function toOrderRow(
  order: TravelOrder,
  employeeName: string,
  companyCountry: string,
  report: TripReport | null,
  caller: { own: boolean; canDecide: boolean; isFinance: boolean },
): TravelOrderRow {
  return {
    ...toOrderView(order, employeeName, companyCountry),
    vehicleId: order.vehicleId,
    total: backCents(order, report) / 100,
    canDecide: caller.canDecide && order.status === TravelOrderStatus.REQUESTED,
    canSettle:
      (caller.own || caller.isFinance) &&
      order.status === TravelOrderStatus.APPROVED,
  };
}
