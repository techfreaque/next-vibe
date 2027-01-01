/**
 * Time Off Request List Repository
 * OWNER, ADMIN and ACCOUNTANT see every request of the company; other members
 * see their own and their direct reports'. Each row says what the caller may
 * do with it.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  isNull,
  lte,
  ne,
  or,
  type SQL,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { documentPage, documentSearchPattern } from "@/finance/document-list";

import {
  hrDepartments,
  hrEmployees,
  hrTimeOffRequests,
  hrTimeOffTypes,
} from "../../../db";
import { TimeOffRequestScope, TimeOffRequestStatus } from "../../../enum";
import {
  canSeePrivate,
  directReportIds,
  hrServerError,
  isHrAdmin,
  linkedEmployeeIds,
  resolveHrCompany,
} from "../../../shared/access";
import { isoDay } from "../../../shared/definition-shared";
import {
  requestStartsInYear,
  roundAmount,
  timeOffTypeName,
} from "../../../shared/time-off";
import { nextWeekBounds } from "../../../shared/work-calendar";
import type {
  TimeOffRequestListRequestOutput,
  TimeOffRequestListResponseOutput,
} from "./definition";

/** Who of a department has no approved time off on a day. */
async function departmentOnDay(
  companyId: string,
  departmentId: string,
  day: string,
  visible: string[] | undefined,
): Promise<{ total: number; notAway: string[] }> {
  const people = await db
    .select({
      id: hrEmployees.id,
      name: hrEmployees.name,
      away: hrTimeOffRequests.id,
    })
    .from(hrEmployees)
    .leftJoin(
      hrTimeOffRequests,
      and(
        eq(hrTimeOffRequests.employeeId, hrEmployees.id),
        eq(hrTimeOffRequests.status, TimeOffRequestStatus.APPROVED),
        lte(hrTimeOffRequests.startDate, day),
        gte(hrTimeOffRequests.endDate, day),
      ),
    )
    .where(
      and(
        eq(hrEmployees.companyId, companyId),
        eq(hrEmployees.departmentId, departmentId),
        eq(hrEmployees.isActive, true),
        visible ? inArray(hrEmployees.id, visible) : undefined,
      ),
    )
    .orderBy(asc(hrEmployees.name));
  return {
    total: new Set(people.map((person) => person.id)).size,
    notAway: people.flatMap(({ name, away }) => (away ? [] : [name])),
  };
}

export class TimeOffRequestListRepository {
  static async listRequests(
    data: TimeOffRequestListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffRequestListResponseOutput>> {
    try {
      const resolved = await resolveHrCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      const empty = {
        total: 0,
        ...documentPage(0, data.page, data.pageSize),
        selectedCompanyId: member?.companyId ?? null,
        canWrite: member ? member.role !== CompanyMemberRole.VIEWER : false,
        requests: [],
      };
      if (!member) {
        return success(empty);
      }
      const companyId = member.companyId;
      const admin = isHrAdmin(member.role);
      const mine = await linkedEmployeeIds(db, companyId, userId);
      const reports = await directReportIds(db, companyId, userId);
      const seesAll = canSeePrivate(member.role);

      const scopeFilter: SQL | undefined =
        data.scope === TimeOffRequestScope.MINE
          ? mine.length > 0
            ? inArray(hrTimeOffRequests.employeeId, mine)
            : undefined
          : data.scope === TimeOffRequestScope.TO_APPROVE
            ? and(
                eq(hrTimeOffRequests.status, TimeOffRequestStatus.SUBMITTED),
                or(isNull(hrEmployees.userId), ne(hrEmployees.userId, userId)),
                admin
                  ? undefined
                  : reports.length > 0
                    ? inArray(hrTimeOffRequests.employeeId, reports)
                    : undefined,
              )
            : undefined;
      const nothingInScope =
        (data.scope === TimeOffRequestScope.MINE && mine.length === 0) ||
        (data.scope === TimeOffRequestScope.TO_APPROVE &&
          !admin &&
          reports.length === 0);
      const visible = [...mine, ...reports];
      if (nothingInScope || (!seesAll && visible.length === 0)) {
        return success(empty);
      }

      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const week = data.nextWeek ? nextWeekBounds() : undefined;
      const day = data.onDate ? isoDay(data.onDate) : undefined;
      const where = and(
        eq(hrTimeOffRequests.companyId, companyId),
        seesAll ? undefined : inArray(hrTimeOffRequests.employeeId, visible),
        scopeFilter,
        data.requestId ? eq(hrTimeOffRequests.id, data.requestId) : undefined,
        pattern
          ? or(
              ilike(hrEmployees.name, pattern),
              ilike(hrEmployees.employeeNumber, pattern),
              ilike(hrEmployees.workEmail, pattern),
              ilike(hrEmployees.workPhone, pattern),
            )
          : undefined,
        data.status ? eq(hrTimeOffRequests.status, data.status) : undefined,
        data.year === undefined
          ? undefined
          : requestStartsInYear(Number(data.year)),
        week
          ? eq(hrTimeOffRequests.status, TimeOffRequestStatus.APPROVED)
          : undefined,
        week ? lte(hrTimeOffRequests.startDate, week.end) : undefined,
        week ? gte(hrTimeOffRequests.endDate, week.start) : undefined,
        day ? lte(hrTimeOffRequests.startDate, day) : undefined,
        day ? gte(hrTimeOffRequests.endDate, day) : undefined,
        data.departmentId
          ? eq(hrEmployees.departmentId, data.departmentId)
          : undefined,
        data.fromDate
          ? gte(hrTimeOffRequests.endDate, isoDay(data.fromDate))
          : undefined,
        data.employeeId
          ? eq(hrTimeOffRequests.employeeId, data.employeeId)
          : undefined,
        data.typeId ? eq(hrTimeOffRequests.typeId, data.typeId) : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(hrTimeOffRequests)
        .innerJoin(
          hrEmployees,
          eq(hrEmployees.id, hrTimeOffRequests.employeeId),
        )
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const dateOrder =
        week || data.fromDate
          ? asc(hrTimeOffRequests.startDate)
          : desc(hrTimeOffRequests.startDate);
      const nameOrder = asc(hrEmployees.name);
      const rows = await db
        .select({
          id: hrTimeOffRequests.id,
          employeeId: hrTimeOffRequests.employeeId,
          employeeName: hrEmployees.name,
          departmentId: hrEmployees.departmentId,
          departmentName: hrDepartments.name,
          employeeUserId: hrEmployees.userId,
          employeeManagerId: hrEmployees.managerId,
          typeName: hrTimeOffTypes.name,
          unit: hrTimeOffTypes.unit,
          startDate: hrTimeOffRequests.startDate,
          endDate: hrTimeOffRequests.endDate,
          amount: hrTimeOffRequests.amount,
          status: hrTimeOffRequests.status,
          reason: hrTimeOffRequests.reason,
          decisionNote: hrTimeOffRequests.decisionNote,
        })
        .from(hrTimeOffRequests)
        .innerJoin(
          hrEmployees,
          eq(hrEmployees.id, hrTimeOffRequests.employeeId),
        )
        .leftJoin(
          hrDepartments,
          and(
            eq(hrDepartments.id, hrEmployees.departmentId),
            eq(hrDepartments.companyId, companyId),
          ),
        )
        .innerJoin(
          hrTimeOffTypes,
          eq(hrTimeOffTypes.id, hrTimeOffRequests.typeId),
        )
        .where(where)
        .orderBy(
          ...(day ? [nameOrder, dateOrder] : [dateOrder, nameOrder]),
          asc(hrTimeOffRequests.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);

      const department =
        day && data.departmentId
          ? await departmentOnDay(
              companyId,
              data.departmentId,
              day,
              seesAll ? undefined : visible,
            )
          : undefined;

      const writer = member.role !== CompanyMemberRole.VIEWER;
      return success({
        ...empty,
        total,
        ...pagination,
        department,
        requests: rows.map((row) => {
          const own = row.employeeUserId === userId;
          const manages =
            row.employeeManagerId !== null &&
            mine.includes(row.employeeManagerId);
          const pending = row.status === TimeOffRequestStatus.SUBMITTED;
          return {
            id: row.id,
            employeeId: row.employeeId,
            employeeName: row.employeeName,
            departmentId: row.departmentId,
            departmentName: row.departmentName,
            typeName: timeOffTypeName(row.typeName, locale),
            unit: row.unit,
            startDate: row.startDate,
            endDate: row.endDate,
            amount: roundAmount(Number(row.amount)),
            status: row.status,
            reason: row.reason,
            decisionNote: row.decisionNote,
            canSubmit:
              row.status === TimeOffRequestStatus.DRAFT &&
              ((own && writer) || admin),
            canDecide: pending && writer && !own && (admin || manages),
            canCancel:
              (row.status === TimeOffRequestStatus.DRAFT ||
                pending ||
                row.status === TimeOffRequestStatus.APPROVED) &&
              ((own && writer) || admin),
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list time off requests", parseError(error));
      return hrServerError(locale);
    }
  }
}
