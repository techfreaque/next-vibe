/**
 * CRM Activity Done Repository
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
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
import { authorizeCrmRecord } from "../../../shared/access";
import { activitySummary } from "../../shared/summary";
import type { CrmActivityDoneResponseOutput } from "./definition";

export class CrmActivityDoneRepository {
  static async markDone(
    activityId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmActivityDoneResponseOutput>> {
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
      const now = new Date();
      const [activity] = await db
        .update(crmActivities)
        .set({ doneAt: now, doneByUserId: userId, updatedAt: now })
        .where(
          and(
            eq(crmActivities.id, activityId),
            eq(crmActivities.companyId, access.data.companyId),
            isNull(crmActivities.doneAt),
          ),
        )
        .returning();
      if (!activity) {
        return fail({
          message: t("errors.alreadyDone"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success({ activity: activitySummary(activity) });
    } catch (error) {
      logger.error("Failed to mark CRM activity done", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
