/**
 * CRM Activity Update Repository
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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

import { crmActivities } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord, isCompanyMember } from "../../../shared/access";
import { crmDay } from "../../../shared/definition-shared";
import { activitySummary } from "../../summary";
import type {
  CrmActivityUpdateRequestOutput,
  CrmActivityUpdateResponseOutput,
} from "./definition";

export class CrmActivityUpdateRepository {
  static async updateActivity(
    activityId: string,
    userId: string,
    data: CrmActivityUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmActivityUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeCrmRecord(
        "activity",
        activityId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      if (
        data.assignedUserId &&
        !(await isCompanyMember(db, companyId, data.assignedUserId))
      ) {
        return fail({
          message: t("errors.invalidReference"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const values: Partial<typeof crmActivities.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (data.summary !== undefined) {
        values.summary = data.summary;
      }
      if (data.kind !== undefined) {
        values.kind = data.kind;
      }
      if (data.dueDate !== undefined) {
        values.dueDate = crmDay(data.dueDate);
      }
      if (data.note !== undefined) {
        const note = data.note.trim();
        values.note = note ? note : null;
      }
      if (data.assignedUserId !== undefined) {
        values.assignedUserId = data.assignedUserId;
      }
      const [activity] = await db
        .update(crmActivities)
        .set(values)
        .where(
          and(
            eq(crmActivities.id, activityId),
            eq(crmActivities.companyId, companyId),
          ),
        )
        .returning();
      if (!activity) {
        return fail({
          message: t("errors.activityNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({ activity: activitySummary(activity) });
    } catch (error) {
      logger.error("Failed to update CRM activity", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
