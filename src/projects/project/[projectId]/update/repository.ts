/**
 * Project Update Repository
 * MEMBER and up change projects with the same rules as create.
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

import { projects } from "../../../db";
import {
  canWriteProjects,
  loadProject,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import { prepareProjectValues, projectSummaryColumns } from "../../write";
import type {
  ProjectUpdateRequestOutput,
  ProjectUpdateResponseOutput,
} from "./definition";

export class ProjectUpdateRepository {
  static async updateProject(
    projectId: string,
    data: ProjectUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectUpdateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadProject(projectId, userId, logger, locale, tx);
        if (!access.success) {
          return access;
        }
        const { row: project, member } = access.data;
        if (!canWriteProjects(member.role)) {
          return projectsForbidden(locale);
        }
        const prepared = await prepareProjectValues(
          tx,
          project.companyId,
          project,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const [updated] = await tx
          .update(projects)
          .set({ ...prepared.data, updatedAt: new Date() })
          .where(eq(projects.id, project.id))
          .returning(projectSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        logger.info("Project updated", { projectId });
        return success({ project: updated });
      });
    } catch (error) {
      logger.error("Failed to update project", parseError(error));
      return projectsServerError(locale);
    }
  }
}
