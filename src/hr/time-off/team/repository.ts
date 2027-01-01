/**
 * Who is there Repository
 * OWNER, ADMIN and ACCOUNTANT see everybody; other members themselves and
 * the people they manage, as in the list of requests.
 */

import "server-only";

import { and, asc, eq, gte, inArray, isNull, lt, lte, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { travelOrders } from "@/expenses/travel/db";
import { TravelOrderStatus } from "@/expenses/travel/enum";

import {
  hrDepartments,
  hrEmployees,
  hrTimeOffRequests,
  hrTimeOffTypes,
} from "../../db";
import { TeamDayState, TimeOffRequestStatus } from "../../enum";
import {
  canSeePrivate,
  directReportIds,
  hrServerError,
  isHrAdmin,
  linkedEmployeeIds,
  resolveHrCompany,
} from "../../shared/access";
import { workplaceOf } from "../../shared/country-rules";
import { isoDay } from "../../shared/definition-shared";
import { timeOffTypeName, todayIso } from "../../shared/time-off";
import { addDays, dutyOn, weekOf } from "../../shared/work-calendar";
import { summarizeDay } from "./day";
import type {
  TeamDay,
  TimeOffTeamRequestOutput,
  TimeOffTeamResponseOutput,
} from "./definition";

export class TimeOffTeamRepository {
  static async getWeek(
    data: TimeOffTeamRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffTeamResponseOutput>> {
    const dayApplied = data.day ? isoDay(data.day) : todayIso();
    const week = weekOf(dayApplied);
    const [monday, sunday] = [week[0], week[6]];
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
      const ownTeamOnly = member !== null && !canSeePrivate(member.role);
      const visible =
        member && ownTeamOnly
          ? [
              ...(await linkedEmployeeIds(db, member.companyId, userId)),
              ...(await directReportIds(db, member.companyId, userId)),
            ]
          : undefined;
      if (!member || visible?.length === 0) {
        return success({
          selectedCompanyId: member?.companyId ?? null,
          dayApplied,
          summary: summarizeDay([], dayApplied, locale),
          ownTeamOnly,
          canWrite: false,
          canDecide: false,
          people: [],
        });
      }
      const { companyId } = member;
      const [company] = await db
        .select({ country: companies.country, region: companies.region })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const employees = await db
        .select({
          id: hrEmployees.id,
          name: hrEmployees.name,
          departmentName: hrDepartments.name,
          country: hrEmployees.country,
          startDate: hrEmployees.startDate,
          endDate: hrEmployees.endDate,
          workWeek: hrEmployees.workWeek,
          extraWorkDays: hrEmployees.extraWorkDays,
          daysOff: hrEmployees.daysOff,
        })
        .from(hrEmployees)
        .leftJoin(hrDepartments, eq(hrDepartments.id, hrEmployees.departmentId))
        .where(
          and(
            eq(hrEmployees.companyId, companyId),
            eq(hrEmployees.isActive, true),
            visible ? inArray(hrEmployees.id, visible) : undefined,
            data.departmentId
              ? eq(hrEmployees.departmentId, data.departmentId)
              : undefined,
            or(
              isNull(hrEmployees.startDate),
              lte(hrEmployees.startDate, sunday),
            ),
            or(isNull(hrEmployees.endDate), gte(hrEmployees.endDate, monday)),
          ),
        )
        .orderBy(asc(hrEmployees.name));
      const absences = await db
        .select({
          employeeId: hrTimeOffRequests.employeeId,
          startDate: hrTimeOffRequests.startDate,
          endDate: hrTimeOffRequests.endDate,
          status: hrTimeOffRequests.status,
          typeName: hrTimeOffTypes.name,
        })
        .from(hrTimeOffRequests)
        .innerJoin(
          hrTimeOffTypes,
          eq(hrTimeOffTypes.id, hrTimeOffRequests.typeId),
        )
        .where(
          and(
            eq(hrTimeOffRequests.companyId, companyId),
            visible
              ? inArray(hrTimeOffRequests.employeeId, visible)
              : undefined,
            inArray(hrTimeOffRequests.status, [
              TimeOffRequestStatus.APPROVED,
              TimeOffRequestStatus.SUBMITTED,
            ]),
            lte(hrTimeOffRequests.startDate, sunday),
            gte(hrTimeOffRequests.endDate, monday),
          ),
        );

      // A trip nobody approved yet may not happen.
      const trips = await db
        .select({
          employeeId: travelOrders.employeeId,
          destination: travelOrders.destination,
          departAt: travelOrders.departAt,
          returnAt: travelOrders.returnAt,
        })
        .from(travelOrders)
        .where(
          and(
            eq(travelOrders.companyId, companyId),
            visible ? inArray(travelOrders.employeeId, visible) : undefined,
            inArray(travelOrders.status, [
              TravelOrderStatus.APPROVED,
              TravelOrderStatus.SETTLED,
            ]),
            lt(travelOrders.departAt, new Date(addDays(sunday, 1))),
            gte(travelOrders.returnAt, new Date(monday)),
          ),
        );

      const people = employees.map((employee) => {
        const duty = dutyOn(
          monday,
          sunday,
          employee,
          workplaceOf(employee.country, company),
        );
        const own = absences.filter((row) => row.employeeId === employee.id);
        const dayOf = (date: string): TeamDay => {
          const employed =
            (employee.startDate ?? date) <= date &&
            (employee.endDate ?? date) >= date;
          const state = employed ? duty(date) : "FREE";
          const nothingElse = {
            date,
            typeName: null,
            destination: null,
            until: null,
          };
          if (state !== "WORK") {
            return { ...nothingElse, state: TeamDayState[state] };
          }
          const covering = own.filter(
            (row) => row.startDate <= date && row.endDate >= date,
          );
          const absence =
            covering.find(
              (row) => row.status === TimeOffRequestStatus.APPROVED,
            ) ?? covering[0];
          const onLeave = absence?.status === TimeOffRequestStatus.APPROVED;
          const trip = onLeave
            ? undefined
            : trips.find(
                (row) =>
                  row.employeeId === employee.id &&
                  isoDay(row.departAt) <= date &&
                  isoDay(row.returnAt) >= date,
              );
          if (trip) {
            return {
              ...nothingElse,
              state: TeamDayState.TRIP,
              destination: trip.destination,
              until: isoDay(trip.returnAt),
            };
          }
          if (!absence) {
            return { ...nothingElse, state: TeamDayState.THERE };
          }
          return {
            ...nothingElse,
            state: onLeave ? TeamDayState.AWAY : TeamDayState.REQUESTED,
            typeName: timeOffTypeName(absence.typeName, locale),
            until: absence.endDate,
          };
        };
        return {
          employeeId: employee.id,
          employeeName: employee.name,
          departmentName: employee.departmentName,
          days: week.map(dayOf),
        };
      });
      return success({
        selectedCompanyId: companyId,
        dayApplied,
        summary: summarizeDay(people, dayApplied, locale),
        ownTeamOnly,
        canWrite: member.role !== CompanyMemberRole.VIEWER,
        // Admins decide for everybody, a manager for the people below them.
        canDecide:
          isHrAdmin(member.role) ||
          (member.role !== CompanyMemberRole.VIEWER &&
            (await directReportIds(db, companyId, userId)).length > 0),
        people,
      });
    } catch (error) {
      logger.error("Failed to read who is there", parseError(error));
      return hrServerError(locale);
    }
  }
}
