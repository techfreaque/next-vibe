import "server-only";

import { and, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { expenseReports } from "@/expenses/db";
import { isoDay } from "@/expenses/shared/endpoint-basics";
import { documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";

import { travelOrders } from "../../db";
import {
  isTravelApprover,
  isTravelFinance,
  loadTravelCompany,
  ownEmployeeId,
  travelFail,
} from "../../shared/company";
import { toOrderRow } from "../shared/order";
import { TRIP_REPORT_COLUMNS } from "../shared/trip-report";
import type {
  TravelOrdersListRequest,
  TravelOrdersListResponse,
} from "./definition";
import { TRAVEL_ORDERS_LIMIT } from "./definition";

export class TravelOrdersListRepository {
  static async list(
    data: TravelOrdersListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrdersListResponse>> {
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
      const filters: SQL[] = [eq(travelOrders.companyId, data.companyId)];
      if (data.status) {
        filters.push(eq(travelOrders.status, data.status));
      }
      if (data.search) {
        const pattern = documentSearchPattern(data.search);
        const found = or(
          ilike(travelOrders.destination, pattern),
          ilike(travelOrders.purpose, pattern),
          ilike(travelOrders.orderNumber, pattern),
          ilike(hrEmployees.name, pattern),
        );
        if (found) {
          filters.push(found);
        }
      }
      // Every trip with at least one day in the period.
      if (data.from) {
        filters.push(
          gte(
            travelOrders.returnAt,
            new Date(`${isoDay(data.from)}T00:00:00Z`),
          ),
        );
      }
      if (data.to) {
        filters.push(
          lte(
            travelOrders.departAt,
            new Date(`${isoDay(data.to)}T23:59:59.999Z`),
          ),
        );
      }
      const { role } = company.data.member;
      const isFinance = isTravelFinance(role);
      const self = await ownEmployeeId(db, data.companyId, userId);
      // Without a finance role people see their own trips and their team's.
      if (!isFinance) {
        if (!self) {
          return success({ profileId: company.data.profile.id, orders: [] });
        }
        const mine = or(
          eq(travelOrders.employeeId, self),
          eq(hrEmployees.managerId, self),
        );
        if (mine) {
          filters.push(mine);
        }
      }
      const rows = await db
        .select({
          order: travelOrders,
          employeeName: hrEmployees.name,
          managerId: hrEmployees.managerId,
          report: TRIP_REPORT_COLUMNS,
        })
        .from(travelOrders)
        .innerJoin(hrEmployees, eq(hrEmployees.id, travelOrders.employeeId))
        .leftJoin(
          expenseReports,
          eq(expenseReports.id, travelOrders.expenseReportId),
        )
        .where(and(...filters))
        // The trip somebody just asked for is on top, whenever it starts.
        .orderBy(desc(travelOrders.createdAt))
        .limit(TRAVEL_ORDERS_LIMIT);
      return success({
        profileId: company.data.profile.id,
        orders: rows.map(({ order, employeeName, managerId, report }) => {
          const own = order.employeeId === self;
          const manages = self !== null && managerId === self;
          return toOrderRow(order, employeeName, company.data.country, report, {
            own,
            canDecide: !own && (isTravelApprover(role) || manages),
            isFinance,
          });
        }),
      });
    } catch (error) {
      logger.error("Travel order list failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
