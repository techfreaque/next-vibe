/**
 * Task List Repository
 * Every member reads tasks. "My tasks" = tasks assigned to the employee
 * linked to the caller's login.
 */

import "server-only";

import { and, asc, count, eq, ilike, inArray, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { documentPage, documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";

import { projects, projectTasks, timesheetEntries } from "../../db";
import { priorityFromNumber, ProjectsScope } from "../../enum";
import {
  canWriteProjects,
  linkedEmployeeId,
  numberOrNull,
  projectsServerError,
  resolveProjectsCompany,
} from "../../shared/access";
import { hoursOf } from "../../shared/billing";
import type {
  TaskListRequestOutput,
  TaskListResponseOutput,
} from "./definition";

export class TaskListRepository {
  static async listTasks(
    data: TaskListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaskListResponseOutput>> {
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
        return success({
          total: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          canWrite: false,
          tasks: [],
        });
      }
      const companyId = member.companyId;
      const mine =
        data.scope === ProjectsScope.MINE
          ? await linkedEmployeeId(db, companyId, userId)
          : null;
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        eq(projectTasks.companyId, companyId),
        data.scope === ProjectsScope.MINE
          ? mine
            ? eq(projectTasks.assigneeEmployeeId, mine)
            : sql`false`
          : undefined,
        data.projectId ? eq(projectTasks.projectId, data.projectId) : undefined,
        data.assigneeEmployeeId
          ? eq(projectTasks.assigneeEmployeeId, data.assigneeEmployeeId)
          : undefined,
        data.status ? eq(projectTasks.status, data.status) : undefined,
        pattern
          ? or(
              ilike(projectTasks.title, pattern),
              ilike(projects.name, pattern),
            )
          : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(projectTasks)
        .innerJoin(projects, eq(projects.id, projectTasks.projectId))
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: projectTasks.id,
          title: projectTasks.title,
          projectId: projectTasks.projectId,
          projectName: projects.name,
          parentId: projectTasks.parentId,
          status: projectTasks.status,
          priority: projectTasks.priority,
          assigneeEmployeeId: projectTasks.assigneeEmployeeId,
          assigneeName: hrEmployees.name,
          deadline: projectTasks.deadline,
          plannedHours: projectTasks.plannedHours,
          completedAt: projectTasks.completedAt,
        })
        .from(projectTasks)
        .innerJoin(projects, eq(projects.id, projectTasks.projectId))
        .leftJoin(
          hrEmployees,
          eq(hrEmployees.id, projectTasks.assigneeEmployeeId),
        )
        .where(where)
        .orderBy(
          asc(sql`lower(${projects.name})`),
          asc(projectTasks.sortOrder),
          asc(projectTasks.createdAt),
          asc(projectTasks.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);
      const logged = rows.length
        ? await db
            .select({
              taskId: timesheetEntries.taskId,
              hours: sql<string>`sum(${timesheetEntries.hours})`,
            })
            .from(timesheetEntries)
            .where(
              inArray(
                timesheetEntries.taskId,
                rows.map((row) => row.id),
              ),
            )
            .groupBy(timesheetEntries.taskId)
        : [];
      const loggedByTask = new Map(
        logged.map((row) => [row.taskId, hoursOf(Number(row.hours))]),
      );

      return success({
        total,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: canWriteProjects(member.role),
        tasks: rows.map((row) => ({
          ...row,
          priority: priorityFromNumber(row.priority),
          plannedHours: numberOrNull(row.plannedHours),
          loggedHours: loggedByTask.get(row.id) ?? 0,
          completedAt: row.completedAt?.toISOString() ?? null,
        })),
      });
    } catch (error) {
      logger.error("Failed to list tasks", parseError(error));
      return projectsServerError(locale);
    }
  }
}
