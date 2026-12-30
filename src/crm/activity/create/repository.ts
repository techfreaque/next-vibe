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
import { completeActivity } from "../shared/complete";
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
      const dueDate = data.dueDate ? crmDay(data.dueDate) : null;
      const callNote = data.completedCallNote;
      const planned = {
        companyId,
        opportunityId: data.opportunityId,
        kind: callNote
          ? CrmActivityKind.CALL
          : (data.kind ?? CrmActivityKind.TODO),
        summary: data.summary,
        note: data.note?.trim() || null,
        dueDate,
        assignedUserId,
        createdByUserId: userId,
      };

      return await db.transaction(async (tx) => {
        if (callNote) {
          const now = new Date();
          const done = {
            note: callNote,
            doneAt: now,
            doneByUserId: userId,
            updatedAt: now,
          };
          const completed = data.completedActivityId
            ? await completeActivity(
                tx,
                data.completedActivityId,
                companyId,
                userId,
                {
                  opportunityId: data.opportunityId,
                  note: callNote,
                },
              )
            : (
                await tx
                  .insert(crmActivities)
                  .values({
                    ...planned,
                    ...done,
                    dueDate: null,
                    assignedUserId: userId,
                  })
                  .returning()
              )[0];
          if (!completed) {
            return fail({
              message: t("errors.alreadyDone"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (!dueDate) {
            return success({
              activity: activitySummary(completed),
              recordedCall: true,
            });
          }
        }
        const [activity] = await tx
          .insert(crmActivities)
          .values(planned)
          .returning();
        return success({
          activity: activitySummary(activity),
          recordedCall: Boolean(callNote),
        });
      });
    } catch (error) {
      logger.error("Failed to create CRM activity", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
