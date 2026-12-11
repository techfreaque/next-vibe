/**
 * Loads one travel order with company rules and the caller's position
 * towards it (own trip, approver, finance).
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import { type TravelOrder, travelOrders } from "./db";
import {
  isTravelApprover,
  isTravelFinance,
  loadTravelCompany,
  managesEmployee,
  ownEmployeeId,
  type TravelCompany,
  travelFail,
  type TravelReader,
} from "./shared";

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
