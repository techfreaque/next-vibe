/** From when to when a new job runs, for whoever did not say. */

import "server-only";

import { and, desc, eq, inArray, isNotNull } from "drizzle-orm";
import { db } from "next-vibe/database";

import { hrEmployees } from "@/hr/db";
import { DEFAULT_WORK_WEEK } from "@/hr/shared/work-calendar";
import { clockTime } from "@/hr/shared/working-time";

import { projectAssignments, timesheetEntries } from "../../db";

export interface PlanTimes {
  startTime: string;
  endTime: string;
}

/** Used only when nothing is known about the project or the person. */
const FALLBACK: PlanTimes = { startTime: "08:00", endTime: "16:00" };
const FALLBACK_START_MINUTES = 8 * 60;

function times(
  row: { startTime: string | null; endTime: string | null } | undefined,
): PlanTimes | null {
  const startTime = clockTime(row?.startTime);
  const endTime = clockTime(row?.endTime);
  return startTime && endTime ? { startTime, endTime } : null;
}

/** The times last planned, else last worked, on a project or by a person. */
async function lastUsed(
  of: { projectId: string } | { employeeId: string },
): Promise<PlanTimes | null> {
  const [planned] = await db
    .select({
      startTime: projectAssignments.startTime,
      endTime: projectAssignments.endTime,
    })
    .from(projectAssignments)
    .where(
      "projectId" in of
        ? eq(projectAssignments.projectId, of.projectId)
        : eq(projectAssignments.employeeId, of.employeeId),
    )
    .orderBy(desc(projectAssignments.updatedAt))
    .limit(1);
  if (planned) {
    return times(planned);
  }
  const [worked] = await db
    .select({
      startTime: timesheetEntries.startTime,
      endTime: timesheetEntries.endTime,
    })
    .from(timesheetEntries)
    .where(
      and(
        "projectId" in of
          ? eq(timesheetEntries.projectId, of.projectId)
          : eq(timesheetEntries.employeeId, of.employeeId),
        isNotNull(timesheetEntries.startTime),
        isNotNull(timesheetEntries.endTime),
      ),
    )
    .orderBy(desc(timesheetEntries.createdAt))
    .limit(1);
  return times(worked);
}

/** A day of the contracted length, from 08:00. */
function contracted(
  weeklyHours: string | null,
  daysPerWeek: number,
): PlanTimes | null {
  const minutes = Math.round(
    (Number(weeklyHours) * 60) / Math.max(daysPerWeek, 1),
  );
  if (!(minutes > 0) || minutes >= 16 * 60) {
    return null;
  }
  const end = FALLBACK_START_MINUTES + minutes;
  return {
    startTime: FALLBACK.startTime,
    endTime: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
  };
}

/**
 * Per person: the project's last times, else the person's own last times or
 * contracted day, else 08:00 to 16:00.
 */
export async function usualTimes(
  projectId: string,
  employeeIds: string[],
): Promise<(employeeId: string) => PlanTimes> {
  const onProject = await lastUsed({ projectId });
  if (onProject) {
    return () => onProject;
  }
  const people = await db
    .select({
      id: hrEmployees.id,
      weeklyHours: hrEmployees.weeklyHours,
      workWeek: hrEmployees.workWeek,
    })
    .from(hrEmployees)
    .where(inArray(hrEmployees.id, employeeIds));
  const own = new Map<string, PlanTimes>();
  for (const person of people) {
    const usual =
      (await lastUsed({ employeeId: person.id })) ??
      contracted(
        person.weeklyHours,
        (person.workWeek ?? DEFAULT_WORK_WEEK).length,
      );
    if (usual) {
      own.set(person.id, usual);
    }
  }
  return (employeeId) => own.get(employeeId) ?? FALLBACK;
}
