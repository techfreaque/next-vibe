/**
 * Time Off Balance Repository
 * OWNER, ADMIN and ACCOUNTANT read every active employee's balance; other
 * members read their own and their direct reports'.
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "../../db";
import {
  canReadTimeOff,
  canSeePrivate,
  directReportIds,
  hrForbidden,
  hrServerError,
  linkedEmployeeIds,
  loadEmployee,
  resolveHrCompany,
} from "../../shared/access";
import {
  computeBalances,
  ensureDefaultTimeOffTypes,
} from "../../shared/time-off";
import type {
  TimeOffBalanceRequestOutput,
  TimeOffBalanceResponseOutput,
} from "./definition";

export class TimeOffBalanceRepository {
  static async getBalances(
    data: TimeOffBalanceRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffBalanceResponseOutput>> {
    const year = data.year ?? new Date().getUTCFullYear();
    try {
      let companyId: string;
      let employeeIds: string[];
      if (data.employeeId) {
        const access = await loadEmployee(
          data.employeeId,
          userId,
          null,
          logger,
          locale,
        );
        if (!access.success) {
          return access;
        }
        if (!(await canReadTimeOff(db, access.data.row, access.data.member))) {
          return hrForbidden(locale);
        }
        companyId = access.data.row.companyId;
        employeeIds = [access.data.row.id];
      } else {
        const resolved = await resolveHrCompany(
          userId,
          data.companyId,
          logger,
          locale,
        );
        if (!resolved.success) {
          return resolved;
        }
        if (!resolved.data) {
          return success({
            selectedCompanyId: null,
            yearApplied: year,
            balances: [],
          });
        }
        companyId = resolved.data.companyId;
        const limitTo = canSeePrivate(resolved.data.role)
          ? null
          : [
              ...(await linkedEmployeeIds(db, companyId, userId)),
              ...(await directReportIds(db, companyId, userId)),
            ];
        const rows =
          limitTo && limitTo.length === 0
            ? []
            : await db
                .select({ id: hrEmployees.id })
                .from(hrEmployees)
                .where(
                  and(
                    eq(hrEmployees.companyId, companyId),
                    eq(hrEmployees.isActive, true),
                    limitTo ? inArray(hrEmployees.id, limitTo) : undefined,
                  ),
                )
                .orderBy(asc(hrEmployees.name));
        employeeIds = rows.map((row) => row.id);
      }
      await ensureDefaultTimeOffTypes(db, companyId);
      const names =
        employeeIds.length === 0
          ? []
          : await db
              .select({ id: hrEmployees.id, name: hrEmployees.name })
              .from(hrEmployees)
              .where(inArray(hrEmployees.id, employeeIds));
      const nameOf = new Map(names.map((row) => [row.id, row.name]));
      const balances = await computeBalances(
        db,
        companyId,
        employeeIds,
        year,
        locale,
      );
      return success({
        selectedCompanyId: companyId,
        yearApplied: year,
        balances: balances.map((balance) => ({
          employeeId: balance.employeeId,
          employeeName: nameOf.get(balance.employeeId) ?? "",
          typeId: balance.typeId,
          typeName: balance.typeName,
          unit: balance.unit,
          allocated: balance.allocated,
          taken: balance.taken,
          pending: balance.pending,
          remaining: balance.remaining,
        })),
      });
    } catch (error) {
      logger.error("Failed to read time off balances", parseError(error));
      return hrServerError(locale);
    }
  }
}
