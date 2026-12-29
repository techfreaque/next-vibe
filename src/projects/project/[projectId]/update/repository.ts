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
import { ProjectStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  canInvoice,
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
import {
  prepareProjectValues,
  projectSummaryColumns,
} from "../../shared/write";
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
        // Billing terms are money: the same roles that invoice set them.
        if (
          !canInvoice(member.role) &&
          (data.billingMode !== undefined ||
            data.hourlyRate !== undefined ||
            data.fixedPrice !== undefined ||
            data.currency !== undefined)
        ) {
          return projectsForbidden(locale);
        }
        // Closing here runs the same check as the close action.
        if (
          (data.status === ProjectStatus.DONE ||
            data.status === ProjectStatus.CANCELLED) &&
          data.status !== project.status
        ) {
          await releaseVoidedEntries(tx, project.companyId);
          const figure = figuresFor(
            await projectFigures(tx, project.companyId, [project.id]),
            project.id,
          );
          if (figure.toInvoiceHours > 0) {
            return projectsConflict(
              scopedTranslation.scopedT(locale).t("errors.hoursToInvoice", {
                hours: String(figure.toInvoiceHours),
              }),
            );
          }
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
