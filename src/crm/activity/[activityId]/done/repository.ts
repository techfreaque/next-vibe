/**
 * CRM Activity Done Repository
 */

import "server-only";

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

import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord } from "../../../shared/access";
import { completeActivity } from "../../shared/complete";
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
      const activity = await completeActivity(
        db,
        activityId,
        access.data.companyId,
        userId,
      );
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
