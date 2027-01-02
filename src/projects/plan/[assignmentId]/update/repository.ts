/**
 * Change a planned job Repository
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { projectAssignments } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import {
  cleanOptional,
  isUniqueViolation,
  projectsConflict,
  projectsNotFound,
  projectsServerError,
} from "../../../shared/access";
import { isoDay } from "../../../shared/definition-shared";
import { loadPlanWeek } from "../../shared/assignments";
import { checkPlanTarget } from "../../shared/write";
import type {
  PlanUpdateRequestOutput,
  PlanUpdateResponseOutput,
} from "./definition";

export class PlanUpdateRepository {
  static async update(
    assignmentId: string,
    data: PlanUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PlanUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [row] = await db
        .select()
        .from(projectAssignments)
        .where(eq(projectAssignments.id, assignmentId))
        .limit(1);
      if (!row) {
        return projectsNotFound(locale);
      }
      const projectId = data.projectId ?? row.projectId;
      // A task belongs to its project: another project drops it.
      const taskId =
        data.taskId === undefined
          ? projectId === row.projectId
            ? row.taskId
            : null
          : data.taskId;
      const employeeId = data.employeeId ?? row.employeeId;
      // The caller must be allowed on the project it is on now, too.
      const now = await checkPlanTarget(
        { projectId: row.projectId, taskId: null, employeeIds: [] },
        userId,
        logger,
        locale,
      );
      if (!now.success) {
        return now;
      }
      const target = await checkPlanTarget(
        { projectId, taskId, employeeIds: [employeeId] },
        userId,
        logger,
        locale,
      );
      if (!target.success) {
        return target;
      }
      if (target.data.companyId !== row.companyId) {
        return projectsNotFound(locale);
      }
      const workDate = data.date ? isoDay(data.date) : row.workDate;
      await db
        .update(projectAssignments)
        .set({
          projectId,
          taskId,
          employeeId,
          workDate,
          startTime: data.startTime ?? row.startTime,
          endTime: data.endTime ?? row.endTime,
          note: cleanOptional(data.note),
          updatedAt: new Date(),
        })
        .where(eq(projectAssignments.id, assignmentId));
      const plan = await loadPlanWeek({
        companyId: row.companyId,
        day: workDate,
        employeeIds: [employeeId],
        locale,
      });
      const assignment = plan.assignments.find(
        (entry) => entry.id === assignmentId,
      );
      return assignment ? success({ assignment }) : projectsNotFound(locale);
    } catch (error) {
      const parsed = parseError(error);
      if (isUniqueViolation(parsed, "project_assignments_once_unique")) {
        return projectsConflict(t("plan.errors.alreadyPlanned"));
      }
      logger.error("Failed to change a planned job", parsed);
      return projectsServerError(locale);
    }
  }
}
