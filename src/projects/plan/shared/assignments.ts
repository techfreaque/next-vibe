/**
 * Assignments of the weekly plan with what speaks against each: absence,
 * holiday or a trip from HR, and a second job at the same time.
 */

import "server-only";

import { and, asc, eq, gte, inArray, lte } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";

import { hrEmployees } from "@/hr/db";
import { TeamDayState } from "@/hr/enum";
import { addDays, weekOf } from "@/hr/shared/work-calendar";
import { shiftsOverlap } from "@/hr/shared/working-time";
import { loadTeamWeek } from "@/hr/time-off/team/week";

import { projectAssignments, projects, projectTasks } from "../../db";
import { PlanClash, type PlanClashValue } from "../../enum";
import type { PlanAssignment } from "./fields";

const DAY_CLASH: Partial<Record<string, typeof PlanClashValue>> = {
  // One word for any absence: the plan never hints at its kind.
  [TeamDayState.AWAY]: PlanClash.OFF,
  [TeamDayState.REQUESTED]: PlanClash.OFF,
  [TeamDayState.HOLIDAY]: PlanClash.HOLIDAY,
  [TeamDayState.FREE]: PlanClash.NOT_SCHEDULED,
  [TeamDayState.TRIP]: PlanClash.TRIP,
};

export interface PlanWeek {
  /** Monday to Sunday. */
  week: string[];
  people: Awaited<ReturnType<typeof loadTeamWeek>>;
  assignments: PlanAssignment[];
}

/** The plan of the week `day` lies in, for all or some of the employees. */
export async function loadPlanWeek({
  companyId,
  day,
  employeeIds,
  locale,
}: {
  companyId: string;
  day: string;
  employeeIds?: string[];
  locale: CountryLanguage;
}): Promise<PlanWeek> {
  const week = weekOf(day);
  const [monday, sunday] = [week[0] ?? day, week[6] ?? day];
  const people = await loadTeamWeek({
    companyId,
    week,
    visible: employeeIds,
    locale,
  });
  // The day before too: a night shift reaches into Monday.
  const rows = await db
    .select({
      id: projectAssignments.id,
      employeeId: projectAssignments.employeeId,
      employeeName: hrEmployees.name,
      date: projectAssignments.workDate,
      startTime: projectAssignments.startTime,
      endTime: projectAssignments.endTime,
      projectId: projectAssignments.projectId,
      projectName: projects.name,
      taskId: projectAssignments.taskId,
      taskTitle: projectTasks.title,
      note: projectAssignments.note,
    })
    .from(projectAssignments)
    .innerJoin(hrEmployees, eq(hrEmployees.id, projectAssignments.employeeId))
    .innerJoin(projects, eq(projects.id, projectAssignments.projectId))
    .leftJoin(projectTasks, eq(projectTasks.id, projectAssignments.taskId))
    .where(
      and(
        eq(projectAssignments.companyId, companyId),
        employeeIds
          ? inArray(projectAssignments.employeeId, employeeIds)
          : undefined,
        gte(projectAssignments.workDate, addDays(monday, -1)),
        lte(projectAssignments.workDate, sunday),
      ),
    )
    .orderBy(
      asc(projectAssignments.workDate),
      asc(projectAssignments.startTime),
      asc(hrEmployees.name),
    );
  const shifts = rows.map((row) => ({
    ...row,
    startTime: row.startTime.slice(0, 5),
    endTime: row.endTime.slice(0, 5),
    breakMinutes: 0,
  }));
  const dayState = new Map(
    people.flatMap((person) =>
      person.days.map((entry) => [
        `${person.employeeId}|${entry.date}`,
        entry.state,
      ]),
    ),
  );
  const assignments = shifts
    .filter((row) => row.date >= monday)
    .map(({ breakMinutes, ...row }): PlanAssignment => {
      const own = { ...row, breakMinutes };
      const booked = shifts.some((other) => {
        if (other.id === row.id || other.employeeId !== row.employeeId) {
          return false;
        }
        const offset =
          other.date === row.date
            ? 0
            : other.date === addDays(row.date, -1)
              ? -1
              : other.date === addDays(row.date, 1)
                ? 1
                : null;
        return offset !== null && shiftsOverlap(own, other, offset);
      });
      const absent =
        DAY_CLASH[dayState.get(`${row.employeeId}|${row.date}`) ?? ""];
      return {
        ...row,
        clashes: [
          ...(absent ? [absent] : []),
          ...(booked ? [PlanClash.DOUBLE_BOOKED] : []),
        ],
      };
    });
  return { week, people, assignments };
}
