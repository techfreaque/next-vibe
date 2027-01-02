/** What every write of the weekly plan checks first. */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import { projects, projectTasks } from "../../db";
import { ProjectStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  canWriteProjects,
  loadProject,
  projectsForbidden,
  projectsInvalid,
} from "../../shared/access";

/**
 * The project of a planned job, checked together with its task and people:
 * all of one company, and the caller may write there.
 */
export async function checkPlanTarget(
  {
    projectId,
    taskId,
    employeeIds,
  }: {
    projectId: string;
    taskId: string | null;
    employeeIds: readonly string[];
  },
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<{ companyId: string }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const project = await loadProject(projectId, userId, logger, locale);
  if (!project.success) {
    return project;
  }
  const { row, member } = project.data;
  if (!canWriteProjects(member.role)) {
    return projectsForbidden(locale);
  }
  // What is already planned there can still be removed.
  if (row.status === ProjectStatus.CANCELLED && employeeIds.length > 0) {
    return projectsInvalid(t("plan.errors.projectCancelled"));
  }
  if (taskId) {
    const [task] = await db
      .select({ id: projectTasks.id })
      .from(projectTasks)
      .where(
        and(eq(projectTasks.id, taskId), eq(projectTasks.projectId, projectId)),
      )
      .limit(1);
    if (!task) {
      return projectsInvalid(t("plan.errors.taskOfProject"));
    }
  }
  const employed = await db
    .select({ id: hrEmployees.id })
    .from(hrEmployees)
    .innerJoin(projects, eq(projects.companyId, hrEmployees.companyId))
    .where(
      and(
        eq(projects.id, projectId),
        eq(hrEmployees.isActive, true),
        inArray(hrEmployees.id, [...employeeIds]),
      ),
    );
  if (employed.length !== new Set(employeeIds).size) {
    return projectsInvalid(t("plan.errors.employee"));
  }
  return success({ companyId: row.companyId });
}
