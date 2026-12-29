/**
 * Timesheet Entry Create Repository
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

import { hrEmployees } from "@/hr/db";

import { timesheetEntries } from "../../db";
import {
  canWriteProjects,
  loadProject,
  optionalNumber,
  projectsForbidden,
  projectsServerError,
} from "../../shared/access";
import { hoursOf } from "../../shared/billing";
import { isoDay } from "../../shared/definition-shared";
import { entrySummary } from "../shared/fields";
import {
  checkDailyHours,
  checkEntryRate,
  checkTask,
  defaultBillable,
  loadOpenProject,
  resolveTimesheetEmployee,
} from "../shared/write";
import type {
  TimesheetCreateRequestOutput,
  TimesheetCreateResponseOutput,
} from "./definition";

export class TimesheetCreateRepository {
  static async createEntry(
    data: TimesheetCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimesheetCreateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadProject(
          data.projectId,
          userId,
          logger,
          locale,
          tx,
        );
        if (!access.success) {
          return access;
        }
        const { member } = access.data;
        const project = await loadOpenProject(
          tx,
          member.companyId,
          data.projectId,
          locale,
        );
        if (!project.success) {
          return project;
        }
        if (!canWriteProjects(member.role)) {
          return projectsForbidden(locale);
        }
        const task = await checkTask(tx, project.data.id, data.taskId, locale);
        if (!task.success) {
          return task;
        }
        const rate = await checkEntryRate(
          tx,
          member,
          project.data.id,
          typeof data.hourlyRate === "number",
          locale,
        );
        if (!rate.success) {
          return rate;
        }
        const employee = await resolveTimesheetEmployee(
          tx,
          member,
          data.employeeId,
          locale,
        );
        if (!employee.success) {
          return employee;
        }
        // Serialize the daily total per employee.
        const [costRow] = await tx
          .select({ hourlyCost: hrEmployees.hourlyCost })
          .from(hrEmployees)
          .where(eq(hrEmployees.id, employee.data))
          .for("update");
        const entryDate = isoDay(data.entryDate ?? new Date());
        const hours = hoursOf(data.hours);
        const day = await checkDailyHours(
          tx,
          employee.data,
          entryDate,
          hours,
          null,
          locale,
        );
        if (!day.success) {
          return day;
        }
        const [created] = await tx
          .insert(timesheetEntries)
          .values({
            companyId: member.companyId,
            employeeId: employee.data,
            projectId: project.data.id,
            taskId: data.taskId ?? null,
            entryDate,
            hours: String(hours),
            description: data.description.trim(),
            billable: data.billable ?? defaultBillable(project.data),
            hourlyRate: optionalNumber(data.hourlyRate) ?? null,
            // Cost of the hour as it was then: a later raise or a new cost
            // rate never rewrites the project's past margin.
            hourlyCost: costRow?.hourlyCost ?? null,
            createdByUserId: userId,
          })
          .returning({
            id: timesheetEntries.id,
            employeeId: timesheetEntries.employeeId,
            projectId: timesheetEntries.projectId,
            entryDate: timesheetEntries.entryDate,
            hours: timesheetEntries.hours,
            billable: timesheetEntries.billable,
          });
        if (!created) {
          return projectsServerError(locale);
        }
        logger.info("Hours logged", {
          entryId: created.id,
          projectId: project.data.id,
        });
        return success({ entry: entrySummary(created) });
      });
    } catch (error) {
      logger.error("Failed to log hours", parseError(error));
      return projectsServerError(locale);
    }
  }
}
