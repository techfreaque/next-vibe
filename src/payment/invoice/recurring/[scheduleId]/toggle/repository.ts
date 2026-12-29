import "server-only";

import { eq } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { recurringInvoiceSchedules } from "@/payment/db";

import { RecurringStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { openRecurringSchedule } from "../../shared/access";
import {
  recurringStatus,
  switchOnWithFirstSchedule,
} from "../../shared/schedule";
import { todayIso, upcomingRecurringDate } from "../../shared/schedule-math";
import type {
  RecurringTogglePath,
  RecurringToggleRequest,
  RecurringToggleResponse,
} from "./definition";

export class RecurringToggleRepository {
  static async toggle(
    userId: string,
    { scheduleId }: RecurringTogglePath,
    { isEnabled }: RecurringToggleRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringToggleResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await openRecurringSchedule(
      scheduleId,
      userId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!opened.success) {
      return opened;
    }
    const { schedule, member } = opened.data;
    const resumes = isEnabled && !schedule.isEnabled;
    // Dates that passed during the pause are skipped, not billed at once.
    const nextRunDate = resumes
      ? upcomingRecurringDate(schedule, todayIso())
      : schedule.nextRunDate;
    if (
      isEnabled &&
      recurringStatus({ ...schedule, nextRunDate }) === RecurringStatus.ENDED
    ) {
      return fail({
        message: t("errors.ended"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    try {
      return await db.transaction(async (tx) => {
        await tx
          .update(recurringInvoiceSchedules)
          .set({ isEnabled, nextRunDate, updatedAt: new Date() })
          .where(eq(recurringInvoiceSchedules.id, scheduleId));
        if (resumes) {
          await switchOnWithFirstSchedule(tx, {
            companyId: schedule.companyId,
            scheduleId,
            member,
          });
        }
        return success({ updated: true });
      });
    } catch (error) {
      logger.error(
        "Failed to pause or resume the recurring invoice",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
