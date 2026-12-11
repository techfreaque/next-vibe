import "server-only";

import { and, desc, eq, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import { travelOrders } from "../../db";
import {
  isTravelFinance,
  loadTravelCompany,
  ownEmployeeId,
  toOrderView,
  travelFail,
} from "../../shared";
import type {
  TravelOrdersListRequest,
  TravelOrdersListResponse,
} from "./definition";

const LIST_LIMIT = 500;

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
      // Members without a finance role see their own trips and their reports'.
      if (!isTravelFinance(company.data.member.role)) {
        const own = await ownEmployeeId(db, data.companyId, userId);
        if (!own) {
          return success({ profileId: company.data.profile.id, orders: [] });
        }
        filters.push(eq(travelOrders.employeeId, own));
      }
      const rows = await db
        .select({ order: travelOrders, employeeName: hrEmployees.name })
        .from(travelOrders)
        .innerJoin(hrEmployees, eq(hrEmployees.id, travelOrders.employeeId))
        .where(and(...filters))
        .orderBy(desc(travelOrders.departAt))
        .limit(LIST_LIMIT);
      return success({
        profileId: company.data.profile.id,
        orders: rows.map((row) =>
          toOrderView(row.order, row.employeeName, company.data.country),
        ),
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
