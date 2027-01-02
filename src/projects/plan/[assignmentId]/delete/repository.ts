/**
 * Remove a planned job Repository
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
import { projectsNotFound, projectsServerError } from "../../../shared/access";
import { checkPlanTarget } from "../../shared/write";
import type { PlanDeleteResponseOutput } from "./definition";

export class PlanDeleteRepository {
  static async remove(
    assignmentId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PlanDeleteResponseOutput>> {
    try {
      const [row] = await db
        .select({ projectId: projectAssignments.projectId })
        .from(projectAssignments)
        .where(eq(projectAssignments.id, assignmentId))
        .limit(1);
      if (!row) {
        return projectsNotFound(locale);
      }
      const allowed = await checkPlanTarget(
        { projectId: row.projectId, taskId: null, employeeIds: [] },
        userId,
        logger,
        locale,
      );
      if (!allowed.success) {
        return allowed;
      }
      await db
        .delete(projectAssignments)
        .where(eq(projectAssignments.id, assignmentId));
      return success({ deletedId: assignmentId });
    } catch (error) {
      logger.error("Failed to remove a planned job", parseError(error));
      return projectsServerError(locale);
    }
  }
}
