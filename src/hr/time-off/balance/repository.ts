/**
 * Time Off Balance Repository
 * OWNER, ADMIN and ACCOUNTANT read every active employee's balance; other
 * members read their own and their direct reports'.
 */

import "server-only";

import { and, asc, eq, ilike, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";
import { documentSearchPattern } from "@/finance/document-list";

import { hrEmployees } from "../../db";
import { scopedTranslation } from "../../i18n";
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
import { explainBalance } from "../../shared/balance-text";
import {
  computeBalances,
  ensureDefaultTimeOffTypes,
} from "../../shared/time-off";
import type {
  TimeOffBalanceRequestOutput,
  TimeOffBalanceResponseOutput,
} from "./definition";
import { leaveBalanceFigure } from "./figures";
import { timeOffBalanceDashboard } from "./layout";

export class TimeOffBalanceRepository {
  static async open(
    data: TimeOffBalanceRequestOutput,
    actor: { user: JwtPrivatePayloadType; locale: CountryLanguage },
    logger: EndpointLogger,
  ): Promise<ResponseType<TimeOffBalanceResponseOutput>> {
    const { user, locale } = actor;
    const { t } = scopedTranslation.scopedT(locale);
    const year = data.year ?? data.range?.from.getUTCFullYear();
    const report = await this.getBalances(
      { ...data, year },
      user.id,
      logger,
      locale,
    );
    if (!report.success) {
      return report;
    }
    const { selectedCompanyId, yearApplied } = report.data;
    const canManage = await CompanyAuthRepository.managesCompany(
      user.id,
      selectedCompanyId,
      logger,
      locale,
    );
    if (data.figures?.length) {
      return success({
        ...report.data,
        leaveBalances: data.figures.includes("leaveBalances")
          ? leaveBalanceFigure(report.data, data.page ?? 1, locale, canManage)
          : undefined,
      });
    }
    const opened = await SenseDashboardRepository.open({
      shipped: timeOffBalanceDashboard,
      title: t("balance.title"),
      actor,
      companyId: selectedCompanyId,
      canShare: canManage,
      period: data.period,
      defaultRange: {
        from: new Date(Date.UTC(yearApplied, 0, 1)),
        to: new Date(Date.UTC(yearApplied + 1, 0, 1)),
      },
      sourceParams: {
        ...(data.employeeId ? { employeeId: data.employeeId } : {}),
        ...(data.search ? { search: data.search } : {}),
        page: data.page ?? 1,
      },
      defaultSourceParams: { year: yearApplied },
      editing: data.editing,
      logger,
    });
    return opened.success
      ? success({ ...report.data, ...opened.data })
      : opened;
  }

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
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const names =
        employeeIds.length === 0
          ? []
          : await db
              .select({ id: hrEmployees.id, name: hrEmployees.name })
              .from(hrEmployees)
              .where(
                and(
                  inArray(hrEmployees.id, employeeIds),
                  pattern ? ilike(hrEmployees.name, pattern) : undefined,
                ),
              );
      const nameOf = new Map(names.map((row) => [row.id, row.name]));
      const balances = await computeBalances(
        db,
        companyId,
        employeeIds.filter((id) => nameOf.has(id)),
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
          carriedIn: balance.carriedIn,
          carriedOut: balance.carriedOut,
          lastYearLeft: balance.lastYearLeft,
          why: explainBalance(balance, year, locale),
        })),
      });
    } catch (error) {
      logger.error("Failed to read time off balances", parseError(error));
      return hrServerError(locale);
    }
  }
}
