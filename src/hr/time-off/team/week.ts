/**
 * The days of a company's people in one week: there, away, asked for leave, on
 * a trip, public holiday or not scheduled. Read by "Who is there" and by the
 * weekly plan of the projects.
 */

import "server-only";

import { and, asc, eq, gte, inArray, isNull, lt, lte, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { companies } from "@/companies/db";
import { travelOrders } from "@/expenses/travel/db";
import { TravelOrderStatus } from "@/expenses/travel/enum";

import {
  hrDepartments,
  hrEmployees,
  hrTimeOffRequests,
  hrTimeOffTypes,
} from "../../db";
import { TeamDayState, TimeOffRequestStatus } from "../../enum";
import { workplaceOf } from "../../shared/country-rules";
import { isoDay } from "../../shared/definition-shared";
import { timeOffTypeName } from "../../shared/time-off";
import { addDays, dutyOn } from "../../shared/work-calendar";
import type { TeamDay, TimeOffTeamResponseOutput } from "./definition";

export async function loadTeamWeek({
  companyId,
  week,
  visible,
  departmentId,
  locale,
}: {
  companyId: string;
  /** Consecutive days in order: a week, or the days of a longer job. */
  week: readonly string[];
  /** Only these employees; undefined: all of the company. */
  visible?: string[];
  departmentId?: string;
  locale: CountryLanguage;
}): Promise<TimeOffTeamResponseOutput["people"]> {
  const [monday, sunday] = [week[0] ?? "", week.at(-1) ?? ""];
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
        departmentId ? eq(hrEmployees.departmentId, departmentId) : undefined,
        or(isNull(hrEmployees.startDate), lte(hrEmployees.startDate, sunday)),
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
    .innerJoin(hrTimeOffTypes, eq(hrTimeOffTypes.id, hrTimeOffRequests.typeId))
    .where(
      and(
        eq(hrTimeOffRequests.companyId, companyId),
        visible ? inArray(hrTimeOffRequests.employeeId, visible) : undefined,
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

  return employees.map((employee) => {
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
        covering.find((row) => row.status === TimeOffRequestStatus.APPROVED) ??
        covering[0];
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
}
