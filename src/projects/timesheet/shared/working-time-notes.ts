/**
 * What recorded days miss under the company's or employee's country rules, as
 * sentences for the reader. A note only: the hours are saved as they were.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";
import { workingTimeRules, workplaceOf } from "@/hr/shared/country-rules";
import {
  clockTime,
  type DayFinding,
  dayFindings,
  type Shift,
} from "@/hr/shared/working-time";

import { timesheetEntries } from "../../db";
import { scopedTranslation } from "../../i18n";
import type { ProjectsReader } from "../../shared/access";
import { shiftDay } from "./write";

export interface EmployeeDay {
  employeeId: string;
  entryDate: string;
}

export async function workingTimeNotes(
  reader: ProjectsReader,
  companyId: string,
  days: readonly EmployeeDay[],
  locale: CountryLanguage,
): Promise<string[]> {
  if (days.length === 0) {
    return [];
  }
  const employeeIds = [...new Set(days.map((day) => day.employeeId))];
  const [company] = await reader
    .select({ country: companies.country, region: companies.region })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  const employees = await reader
    .select({
      id: hrEmployees.id,
      name: hrEmployees.name,
      country: hrEmployees.country,
    })
    .from(hrEmployees)
    .where(
      and(
        eq(hrEmployees.companyId, companyId),
        inArray(hrEmployees.id, employeeIds),
      ),
    );
  // All of the employee's work counts, whatever the list is filtered to.
  const rows = await reader
    .select({
      employeeId: timesheetEntries.employeeId,
      entryDate: timesheetEntries.entryDate,
      hours: timesheetEntries.hours,
      startTime: timesheetEntries.startTime,
      endTime: timesheetEntries.endTime,
      breakMinutes: timesheetEntries.breakMinutes,
    })
    .from(timesheetEntries)
    .where(
      and(
        eq(timesheetEntries.companyId, companyId),
        inArray(timesheetEntries.employeeId, employeeIds),
        inArray(timesheetEntries.entryDate, [
          ...new Set(
            days.flatMap((day) => [shiftDay(day.entryDate, -1), day.entryDate]),
          ),
        ]),
      ),
    );
  const byDay = Map.groupBy(
    rows,
    (row) => `${row.employeeId}|${row.entryDate}`,
  );
  const shiftsOf = (key: string): Shift[] =>
    (byDay.get(key) ?? []).flatMap((row) => {
      const startTime = clockTime(row.startTime);
      const endTime = clockTime(row.endTime);
      return startTime && endTime
        ? [{ startTime, endTime, breakMinutes: row.breakMinutes }]
        : [];
    });

  const { t } = scopedTranslation.scopedT(locale);
  const sentence = (finding: DayFinding): string => {
    if (finding.kind === "breakShort") {
      return t("workingTime.breakShort", {
        taken: String(finding.taken),
        required: String(finding.required),
        over: String(finding.over),
      });
    }
    if (finding.kind === "dayLong") {
      return t("workingTime.dayLong", {
        worked: String(finding.worked),
        max: String(finding.max),
      });
    }
    return t("workingTime.restShort", {
      rested: String(finding.rested),
      required: String(finding.required),
    });
  };

  const unique = [
    ...new Map(
      days.map((day) => [`${day.employeeId}|${day.entryDate}`, day]),
    ).values(),
  ].toSorted((a, b) => a.entryDate.localeCompare(b.entryDate));
  return unique.flatMap(({ employeeId, entryDate }) => {
    const employee = employees.find((entry) => entry.id === employeeId);
    const rules = workingTimeRules(
      workplaceOf(employee?.country ?? null, company),
    );
    if (!employee || !rules) {
      return [];
    }
    const key = `${employeeId}|${entryDate}`;
    return dayFindings(
      {
        shifts: shiftsOf(key),
        untimedHours: (byDay.get(key) ?? [])
          .filter((row) => !row.startTime || !row.endTime)
          .reduce((sum, row) => sum + Number(row.hours), 0),
        previousShifts: shiftsOf(`${employeeId}|${shiftDay(entryDate, -1)}`),
      },
      rules,
    ).map(
      (finding) =>
        `${employee.name}, ${formatDocDate(entryDate, locale)}: ${sentence(finding)}`,
    );
  });
}
