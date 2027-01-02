/**
 * Weekly plan Repository
 * Every member of the company reads the plan. Who is absent shows as
 * "Off", never why.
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
import { todayIso } from "@/hr/shared/time-off";

import { ProjectsScope } from "../../enum";
import {
  canWriteProjects,
  linkedEmployeeId,
  projectsServerError,
  resolveProjectsCompany,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { loadPlanWeek } from "../shared/assignments";
import type {
  WeekPlanRequestOutput,
  WeekPlanResponseOutput,
} from "./definition";

export class WeekPlanRepository {
  static async getWeek(
    data: WeekPlanRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WeekPlanResponseOutput>> {
    const dayApplied = data.day ? isoDay(data.day) : todayIso();
    try {
      const resolved = await resolveProjectsCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      const mine =
        member && data.scope === ProjectsScope.MINE
          ? await linkedEmployeeId(db, member.companyId, userId)
          : undefined;
      // "Mine" without an own employee record is an empty plan.
      if (!member || mine === null) {
        return success({
          selectedCompanyId: member?.companyId ?? null,
          canWrite: member ? canWriteProjects(member.role) : false,
          dayApplied,
          clashCount: 0,
          people: [],
          assignments: [],
        });
      }
      const plan = await loadPlanWeek({
        companyId: member.companyId,
        day: dayApplied,
        employeeIds: mine ? [mine] : undefined,
        locale,
      });
      const assignments = data.projectId
        ? plan.assignments.filter((row) => row.projectId === data.projectId)
        : plan.assignments;
      return success({
        selectedCompanyId: member.companyId,
        canWrite: canWriteProjects(member.role),
        dayApplied,
        clashCount: assignments.filter((row) => row.clashes.length > 0).length,
        people: plan.people.map(({ employeeId, employeeName, days }) => ({
          employeeId,
          employeeName,
          days: days.map(({ date, state }) => ({
            date,
            // Asked-for leave reads like any other absence here.
            state: state === TeamDayState.REQUESTED ? TeamDayState.AWAY : state,
          })),
        })),
        assignments,
      });
    } catch (error) {
      logger.error("Failed to read the weekly plan", parseError(error));
      return projectsServerError(locale);
    }
  }
}
