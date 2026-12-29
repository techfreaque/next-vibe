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
import type { UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { recurringInvoiceSchedules } from "@/payment/db";

import { scopedTranslation } from "../../i18n";
import { openRecurringSchedule } from "../../shared/access";
import { prepareRecurringSchedule } from "../../shared/schedule";
import type {
  RecurringUpdateRequest,
  RecurringUpdateResponse,
} from "./definition";

export class RecurringUpdateRepository {
  static async updateSchedule(
    scheduleId: string,
    user: { id: string; roles: readonly UserRoleValue[] },
    data: RecurringUpdateRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RecurringUpdateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const opened = await openRecurringSchedule(
      scheduleId,
      user.id,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!opened.success) {
      return opened;
    }
    const { companyId } = opened.data.schedule;
    try {
      return await db.transaction(async (tx) => {
        const [saved] = await tx
          .select({
            nextRunDate: recurringInvoiceSchedules.nextRunDate,
            anchorDay: recurringInvoiceSchedules.anchorDay,
          })
          .from(recurringInvoiceSchedules)
          .where(eq(recurringInvoiceSchedules.id, scheduleId))
          .limit(1);
        const prepared = await prepareRecurringSchedule(tx, {
          companyId,
          userId: user.id,
          callerRoles: user.roles,
          data,
          saved,
          locale,
        });
        if (!prepared.success) {
          return prepared;
        }
        await tx
          .update(recurringInvoiceSchedules)
          .set({
            ...prepared.data,
            // Runs are written in the name of a user who still exists.
            createdByUserId: opened.data.schedule.createdByUserId ?? user.id,
            updatedAt: new Date(),
          })
          .where(eq(recurringInvoiceSchedules.id, scheduleId));
        return success({ saved: true });
      });
    } catch (error) {
      logger.error("Failed to change the recurring invoice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
