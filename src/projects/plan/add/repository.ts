/**
 * Plan a job Repository
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { TeamDayState } from "@/hr/enum";
import { addDays, weekOf } from "@/hr/shared/work-calendar";
import { loadTeamWeek } from "@/hr/time-off/team/week";

import { projectAssignments } from "../../db";
import { PlanClash, type PlanClashValue } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  clean,
  projectsInvalid,
  projectsServerError,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { loadPlanWeek } from "../shared/assignments";
import { usualTimes } from "../shared/times";
import { checkPlanTarget } from "../shared/write";
import type { PlanAddRequestOutput, PlanAddResponseOutput } from "./definition";

/** Longest job one call plans: two months. */
const LONGEST_JOB_DAYS = 62;

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Why a day of a longer job is left out. */
const LEFT_OUT: Partial<Record<string, typeof PlanClashValue>> = {
  [TeamDayState.AWAY]: PlanClash.OFF,
  [TeamDayState.HOLIDAY]: PlanClash.HOLIDAY,
  [TeamDayState.FREE]: PlanClash.NOT_SCHEDULED,
};

/**
 * Who works on which of the days. A single day is taken as asked; over several,
 * days off, holidays and approved absences are left out.
 */
async function splitDays({
  companyId,
  days,
  employeeIds,
  locale,
}: {
  companyId: string;
  days: string[];
  employeeIds: string[];
  locale: CountryLanguage;
}): Promise<{
  planned: { employeeId: string; date: string }[];
  skipped: PlanAddResponseOutput["skipped"];
}> {
  const all = employeeIds.flatMap((employeeId) =>
    days.map((date) => ({ employeeId, date })),
  );
  if (days.length === 1) {
    return { planned: all, skipped: [] };
  }
  const people = await loadTeamWeek({
    companyId,
    week: days,
    visible: employeeIds,
    locale,
  });
  const planned: { employeeId: string; date: string }[] = [];
  const skipped: PlanAddResponseOutput["skipped"] = [];
  for (const { employeeId, date } of all) {
    const person = people.find((row) => row.employeeId === employeeId);
    const state = person?.days.find((row) => row.date === date)?.state;
    const reason = LEFT_OUT[state ?? TeamDayState.FREE];
    if (reason) {
      skipped.push({
        employeeId,
        employeeName: person?.employeeName ?? "",
        date,
        reason,
      });
    } else {
      planned.push({ employeeId, date });
    }
  }
  return { planned, skipped };
}

export class PlanAddRepository {
  static async add(
    data: PlanAddRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PlanAddResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const employeeIds = [...new Set(data.employeeIds)];
      const taskId = data.taskId ?? null;
      const target = await checkPlanTarget(
        { projectId: data.projectId, taskId, employeeIds },
        userId,
        logger,
        locale,
      );
      if (!target.success) {
        return target;
      }
      const { companyId } = target.data;
      const from = isoDay(data.date);
      const to = data.toDate ? isoDay(data.toDate) : from;
      const span = daysBetween(from, to);
      if (span < 0) {
        return projectsInvalid(t("plan.errors.range"));
      }
      if (span >= LONGEST_JOB_DAYS) {
        return projectsInvalid(
          t("plan.errors.rangeTooLong", { days: String(LONGEST_JOB_DAYS) }),
        );
      }
      const days = [...Array(span + 1).keys()].map((index) =>
        addDays(from, index),
      );
      const { planned, skipped } = await splitDays({
        companyId,
        days,
        employeeIds,
        locale,
      });
      const usual = await usualTimes(data.projectId, employeeIds);
      const inserted = planned.length
        ? await db
            .insert(projectAssignments)
            .values(
              planned.map(({ employeeId, date }) => ({
                companyId,
                employeeId,
                projectId: data.projectId,
                taskId,
                workDate: date,
                startTime: data.startTime ?? usual(employeeId).startTime,
                endTime: data.endTime ?? usual(employeeId).endTime,
                note: clean(data.note),
                createdByUserId: userId,
              })),
            )
            // The same person, day, start and project is already planned.
            .onConflictDoNothing()
            .returning({ id: projectAssignments.id })
        : [];
      const ids = new Set(inserted.map(({ id }) => id));
      const added: PlanAddResponseOutput["added"] = [];
      for (const monday of new Set(days.map((day) => weekOf(day)[0] ?? day))) {
        const plan = await loadPlanWeek({
          companyId,
          day: monday,
          employeeIds,
          locale,
        });
        added.push(...plan.assignments.filter((row) => ids.has(row.id)));
      }
      return success({
        added,
        skipped,
        alreadyPlanned: planned.length - ids.size,
      });
    } catch (error) {
      logger.error("Failed to plan a job", parseError(error));
      return projectsServerError(locale);
    }
  }
}
