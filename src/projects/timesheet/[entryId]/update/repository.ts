/**
 * Timesheet Entry Update Repository
 * Own hours, or anyone's for OWNER and ADMIN. Billed hours are locked.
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

import { timesheetEntries } from "../../../db";
import {
  loadEntry,
  optionalNumber,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import { hoursOf, releaseVoidedEntries } from "../../../shared/billing";
import { isoDay } from "../../../shared/definition-shared";
import { entrySummary } from "../../shared/fields";
import {
  canChangeEntry,
  checkDailyHours,
  checkEntryRate,
  checkTask,
  loadOpenProject,
  refuseIfInvoiced,
} from "../../shared/write";
import type {
  TimesheetUpdateRequestOutput,
  TimesheetUpdateResponseOutput,
} from "./definition";

export class TimesheetUpdateRepository {
  static async updateEntry(
    entryId: string,
    data: TimesheetUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimesheetUpdateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadEntry(entryId, userId, logger, locale, tx);
        if (!access.success) {
          return access;
        }
        const { member } = access.data;
        await releaseVoidedEntries(tx, member.companyId);
        const [entry] = await tx
          .select()
          .from(timesheetEntries)
          .where(eq(timesheetEntries.id, entryId))
          .for("update");
        if (!entry) {
          return projectsServerError(locale);
        }
        if (!(await canChangeEntry(tx, member, entry.employeeId))) {
          return projectsForbidden(locale);
        }
        const invoiced = await refuseIfInvoiced(tx, entry.invoiceId, locale);
        if (!invoiced.success) {
          return invoiced;
        }
        // Hours of a done or cancelled project stay as they were closed.
        const open = await loadOpenProject(
          tx,
          member.companyId,
          entry.projectId,
          locale,
        );
        if (!open.success) {
          return open;
        }
        const task = await checkTask(tx, entry.projectId, data.taskId, locale);
        if (!task.success) {
          return task;
        }
        const rate = await checkEntryRate(
          tx,
          member,
          entry.projectId,
          data.hourlyRate !== undefined,
          locale,
        );
        if (!rate.success) {
          return rate;
        }
        await tx
          .select({ id: hrEmployees.id })
          .from(hrEmployees)
          .where(eq(hrEmployees.id, entry.employeeId))
          .for("update");
        const entryDate = data.entryDate
          ? isoDay(data.entryDate)
          : entry.entryDate;
        const hours =
          data.hours === undefined ? Number(entry.hours) : hoursOf(data.hours);
        const day = await checkDailyHours(
          tx,
          entry.employeeId,
          entryDate,
          hours,
          entry.id,
          locale,
        );
        if (!day.success) {
          return day;
        }
        const [updated] = await tx
          .update(timesheetEntries)
          .set({
            taskId: data.taskId,
            entryDate,
            hours: String(hours),
            description: data.description?.trim(),
            billable: data.billable,
            hourlyRate: optionalNumber(data.hourlyRate),
            updatedAt: new Date(),
          })
          .where(eq(timesheetEntries.id, entry.id))
          .returning({
            id: timesheetEntries.id,
            employeeId: timesheetEntries.employeeId,
            projectId: timesheetEntries.projectId,
            entryDate: timesheetEntries.entryDate,
            hours: timesheetEntries.hours,
            billable: timesheetEntries.billable,
          });
        if (!updated) {
          return projectsServerError(locale);
        }
        logger.info("Hours corrected", { entryId });
        return success({ entry: entrySummary(updated) });
      });
    } catch (error) {
      logger.error("Failed to update hours", parseError(error));
      return projectsServerError(locale);
    }
  }
}
