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

import { projectAssignments } from "../../db";
import { clean, projectsServerError } from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { loadPlanWeek } from "../shared/assignments";
import { checkPlanTarget } from "../shared/write";
import type { PlanAddRequestOutput, PlanAddResponseOutput } from "./definition";

export class PlanAddRepository {
  static async add(
    data: PlanAddRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PlanAddResponseOutput>> {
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
      const workDate = isoDay(data.date);
      const inserted = await db
        .insert(projectAssignments)
        .values(
          employeeIds.map((employeeId) => ({
            companyId: target.data.companyId,
            employeeId,
            projectId: data.projectId,
            taskId,
            workDate,
            startTime: data.startTime,
            endTime: data.endTime,
            note: clean(data.note),
            createdByUserId: userId,
          })),
        )
        // The same person, day, start and project is already planned.
        .onConflictDoNothing()
        .returning({ id: projectAssignments.id });
      const ids = new Set(inserted.map(({ id }) => id));
      const plan = await loadPlanWeek({
        companyId: target.data.companyId,
        day: workDate,
        employeeIds,
        locale,
      });
      return success({
        added: plan.assignments.filter((row) => ids.has(row.id)),
        alreadyPlanned: employeeIds.length - ids.size,
      });
    } catch (error) {
      logger.error("Failed to plan a job", parseError(error));
      return projectsServerError(locale);
    }
  }
}
