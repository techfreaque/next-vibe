/**
 * Timesheet Entry Delete Repository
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

import { timesheetEntries } from "../../../db";
import {
  loadEntry,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import { releaseVoidedEntries } from "../../../shared/billing";
import {
  canChangeEntry,
  loadOpenProject,
  refuseIfInvoiced,
} from "../../shared/write";
import type { TimesheetDeleteResponseOutput } from "./definition";

export class TimesheetDeleteRepository {
  static async deleteEntry(
    entryId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimesheetDeleteResponseOutput>> {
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
        await tx
          .delete(timesheetEntries)
          .where(eq(timesheetEntries.id, entry.id));
        logger.info("Hours deleted", { entryId });
        return success({ deletedId: entry.id, hours: Number(entry.hours) });
      });
    } catch (error) {
      logger.error("Failed to delete hours", parseError(error));
      return projectsServerError(locale);
    }
  }
}
