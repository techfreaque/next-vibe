/**
 * Copy or move a week Repository
 * Jobs of inactive employees and cancelled projects stay where they are.
 */

import "server-only";

import { and, eq, gte, inArray, lte, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";
import { addDays, weekOf } from "@/hr/shared/work-calendar";

import { projectAssignments, projects } from "../../db";
import { ProjectStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  canWriteProjects,
  projectsForbidden,
  projectsInvalid,
  projectsServerError,
  resolveProjectsCompany,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { loadPlanWeek } from "../shared/assignments";
import type {
  PlanCopyRequestOutput,
  PlanCopyResponseOutput,
} from "./definition";

const DAY_MS = 24 * 60 * 60 * 1000;

export class PlanCopyRepository {
  static async copyWeek(
    data: PlanCopyRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PlanCopyResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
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
      if (!member) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!canWriteProjects(member.role)) {
        return projectsForbidden(locale);
      }
      const { companyId } = member;
      const from = weekOf(isoDay(data.fromWeek));
      const to = weekOf(isoDay(data.toWeek));
      const [fromMonday, fromSunday] = [from[0] ?? "", from[6] ?? ""];
      const toMonday = to[0] ?? "";
      if (fromMonday === toMonday) {
        return projectsInvalid(t("plan.errors.sameWeek"));
      }
      const offset = Math.round(
        (Date.parse(toMonday) - Date.parse(fromMonday)) / DAY_MS,
      );
      const { copied, found } = await db.transaction(async (tx) => {
        const rows = await tx
          .select({ job: projectAssignments })
          .from(projectAssignments)
          .innerJoin(projects, eq(projects.id, projectAssignments.projectId))
          .innerJoin(
            hrEmployees,
            eq(hrEmployees.id, projectAssignments.employeeId),
          )
          .where(
            and(
              eq(projectAssignments.companyId, companyId),
              gte(projectAssignments.workDate, fromMonday),
              lte(projectAssignments.workDate, fromSunday),
              data.employeeId
                ? eq(projectAssignments.employeeId, data.employeeId)
                : undefined,
              eq(hrEmployees.isActive, true),
              ne(projects.status, ProjectStatus.CANCELLED),
            ),
          )
          .for("update", { of: projectAssignments });
        if (rows.length === 0) {
          return { copied: 0, found: 0 };
        }
        const inserted = await tx
          .insert(projectAssignments)
          .values(
            rows.map(({ job }) => ({
              companyId,
              employeeId: job.employeeId,
              projectId: job.projectId,
              taskId: job.taskId,
              workDate: addDays(job.workDate, offset),
              startTime: job.startTime,
              endTime: job.endTime,
              note: job.note,
              createdByUserId: userId,
            })),
          )
          .onConflictDoNothing()
          .returning({ id: projectAssignments.id });
        // What was already planned there leaves the old week too.
        if (data.move) {
          await tx.delete(projectAssignments).where(
            inArray(
              projectAssignments.id,
              rows.map(({ job }) => job.id),
            ),
          );
        }
        return { copied: inserted.length, found: rows.length };
      });
      const plan = await loadPlanWeek({
        companyId,
        day: toMonday,
        employeeIds: data.employeeId ? [data.employeeId] : undefined,
        locale,
      });
      return success({
        toMonday,
        copied,
        alreadyPlanned: found - copied,
        clashCount: plan.assignments.filter((row) => row.clashes.length > 0)
          .length,
      });
    } catch (error) {
      logger.error("Failed to copy a planned week", parseError(error));
      return projectsServerError(locale);
    }
  }
}
