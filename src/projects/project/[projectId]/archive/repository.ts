/**
 * Project Close Repository
 * MEMBER and up close projects. Hours still to invoice block closing: bill
 * them or mark them not billable first.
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
import { scopedTranslation } from "../../../i18n";
import {
  canWriteProjects,
  loadProject,
  projectsConflict,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import {
  figuresFor,
  projectFigures,
  releaseVoidedEntries,
} from "../../../shared/billing";
import { projectSummaryColumns } from "../../shared/write";
import type {
  ProjectArchiveRequestOutput,
  ProjectArchiveResponseOutput,
} from "./definition";

export class ProjectArchiveRepository {
  static async archiveProject(
    projectId: string,
    data: ProjectArchiveRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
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
        await releaseVoidedEntries(tx, project.companyId);
        const figure = figuresFor(
          await projectFigures(tx, project.companyId, [project.id]),
          project.id,
        );
        if (figure.toInvoiceHours > 0) {
          return projectsConflict(
            t("errors.hoursToInvoice", {
              hours: String(figure.toInvoiceHours),
            }),
          );
        }
        const [updated] = await tx
          .update(projects)
          .set({ status: data.status, updatedAt: new Date() })
          .where(eq(projects.id, project.id))
          .returning(projectSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        logger.info("Project closed", { projectId, status: data.status });
        return success({ project: updated });
      });
    } catch (error) {
      logger.error("Failed to close project", parseError(error));
      return projectsServerError(locale);
    }
  }
}
