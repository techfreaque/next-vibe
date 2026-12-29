/**
 * CRM Activity Create Repository
 * Assigned to the creator unless another company member is named.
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

import { crmActivities } from "../../db";
import { CrmActivityKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { authorizeCrmRecord, isCompanyMember } from "../../shared/access";
import { crmDay } from "../../shared/endpoint-basics";
import { activitySummary } from "../shared/summary";
import type {
  CrmActivityCreateRequestOutput,
  CrmActivityCreateResponseOutput,
} from "./definition";

export class CrmActivityCreateRepository {
  static async createActivity(
    userId: string,
    data: CrmActivityCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmActivityCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeCrmRecord(
        "opportunity",
        data.opportunityId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      const assignedUserId =
        data.assignedUserId === undefined ? userId : data.assignedUserId;
      if (
        assignedUserId &&
        !(await isCompanyMember(db, companyId, assignedUserId))
      ) {
        return fail({
          message: t("errors.invalidReference"),
          errorType: ErrorResponseTypes.BAD_REQUEST,
        });
      }
      const note = data.note?.trim();
      const [activity] = await db
        .insert(crmActivities)
        .values({
          companyId,
          opportunityId: data.opportunityId,
          kind: data.kind ?? CrmActivityKind.TODO,
          summary: data.summary,
          note: note ? note : null,
          dueDate: data.dueDate ? crmDay(data.dueDate) : null,
          assignedUserId,
          createdByUserId: userId,
        })
        .returning();
      if (!activity) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ activity: activitySummary(activity) });
    } catch (error) {
      logger.error("Failed to create CRM activity", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
