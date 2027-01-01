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
import { hrEmployees } from "@/hr/db";

import { type TravelOrder, travelOrders } from "../../db";
import { TravelOrderStatus, TravelTransport } from "../../enum";
import { scopedTranslation, type TravelTranslationKey } from "../../i18n";
import {
  computeMileageCents,
  computePerDiem,
  type PerDiemResult,
} from "../../shared/calculator";
import {
  companyAssetExists,
  isTravelApprover,
  isTravelFinance,
  loadTravelCompany,
  managesEmployee,
  ownEmployeeId,
  toCents,
  type TravelCompany,
  travelFail,
  type TravelReader,
} from "../../shared/company";
import type { TravelOrderRow, TravelOrderView } from "./order-fields";

export interface OrderAccess {
  order: TravelOrder;
  employeeName: string;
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
    .select({ order: travelOrders, employeeName: hrEmployees.name })
    .from(travelOrders)
    .innerJoin(hrEmployees, eq(hrEmployees.id, travelOrders.employeeId))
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

export interface OrderCalculationInput {
  destinationCountry: string;
  departAt: Date;
  returnAt: Date;
  transport: TravelOrder["transport"];
  distanceKm: number;
  breakfasts: number;
  lunches: number;
  dinners: number;
  foreignDailyRateCents: number | null;
}

export type OrderCalculation =
  | {
      ok: true;
      perDiem: PerDiemResult;
      mileageCents: number;
    }
  | {
      ok: false;
      key: TravelTranslationKey;
      params?: Record<string, string>;
    };

/** Validates the trip facts and prices them with the country rules. */
export function calculateOrder(
  company: TravelCompany,
  input: OrderCalculationInput,
): OrderCalculation {
  if (input.returnAt.getTime() <= input.departAt.getTime()) {
    return { ok: false, key: "errors.returnBeforeDeparture" };
  }
  const foreign = input.destinationCountry !== company.country;
  if (foreign && input.foreignDailyRateCents === null) {
    return {
      ok: false,
      key: "errors.foreignRateMissing",
      params: { country: input.destinationCountry },
    };
  }
  const perDiem = computePerDiem(company.profile.travel, {
    departAt: input.departAt,
    returnAt: input.returnAt,
    breakfasts: input.breakfasts,
    lunches: input.lunches,
    dinners: input.dinners,
    foreignDailyRateCents: foreign ? input.foreignDailyRateCents : null,
  });
  const mileageCents = computeMileageCents(
    company.profile.travel,
    input.distanceKm,
    input.transport === TravelTransport.PRIVATE_CAR,
  );
  return { ok: true, perDiem, mileageCents };
}

export type TripRequest = Pick<
  OrderCalculationInput,
  "destinationCountry" | "departAt" | "returnAt" | "distanceKm"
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
    vehicleAssetId?: string;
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
      | "vehicleAssetId"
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
  const facts = {
    destinationCountry: data.destinationCountry,
    departAt: data.departAt,
    returnAt: data.returnAt,
    transport: data.transport,
    distanceKm: data.distanceKm,
    breakfasts: data.breakfasts,
    lunches: data.lunches,
    dinners: data.dinners,
    foreignDailyRateCents,
  };
  const calculation = calculateOrder(company, facts);
  if (!calculation.ok) {
    return travelFail(
      locale,
      calculation.key,
      ErrorResponseTypes.VALIDATION_ERROR,
      calculation.params,
    );
  }
  let vehicleAssetId: string | null = null;
  if (data.transport === TravelTransport.COMPANY_VEHICLE) {
    if (!data.vehicleAssetId) {
      return travelFail(
        locale,
        "errors.vehicleRequired",
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    const asset = await companyAssetExists(
      reader,
      companyId,
      data.vehicleAssetId,
    );
    if (!asset) {
      return travelFail(
        locale,
        "errors.vehicleInvalid",
        ErrorResponseTypes.VALIDATION_ERROR,
      );
    }
    vehicleAssetId = asset.id;
  }
  return success({
    values: {
      ...facts,
      purpose: data.purpose,
      destination: data.destination,
      vehicleAssetId,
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

/** What the caller may do with the trip before it is settled. */
export function orderRights({ order, own, isFinance, company }: OrderAccess): {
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
    canAddReceipt: canWithdraw && order.expenseReportId === null,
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

/** The order as a list or record row: with its total and the caller's next step. */
export function toOrderRow(
  order: TravelOrder,
  employeeName: string,
  companyCountry: string,
  caller: { own: boolean; canDecide: boolean; isFinance: boolean },
): TravelOrderRow {
  return {
    ...toOrderView(order, employeeName, companyCountry),
    vehicleAssetId: order.vehicleAssetId,
    total: (order.perDiemCents + order.mileageCents) / 100,
    canDecide: caller.canDecide && order.status === TravelOrderStatus.REQUESTED,
    canSettle:
      (caller.own || caller.isFinance) &&
      order.status === TravelOrderStatus.APPROVED,
  };
}
