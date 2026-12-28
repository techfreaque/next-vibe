/**
 * CRM Stage Archive Repository
 */

import "server-only";

import { and, count, eq, ne } from "drizzle-orm";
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

import { crmOpportunities, crmStages } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord } from "../../../shared/access";
import { stageSummary } from "../../shared/summary";
import type { CrmStageArchiveResponseOutput } from "./definition";

export class CrmStageArchiveRepository {
  static async archiveStage(
    stageId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmStageArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeCrmRecord(
        "stage",
        stageId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      return await db.transaction(async (tx) => {
        const [stage] = await tx
          .select()
          .from(crmStages)
          .where(
            and(eq(crmStages.id, stageId), eq(crmStages.companyId, companyId)),
          )
          .for("update");
        if (!stage) {
          return fail({
            message: t("errors.stageNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!stage.isActive) {
          return success({ stage: stageSummary(stage, t) });
        }
        const [open] = await tx
          .select({ value: count() })
          .from(crmOpportunities)
          .where(
            and(
              eq(crmOpportunities.stageId, stageId),
              eq(crmOpportunities.status, OpportunityStatus.OPEN),
            ),
          );
        if ((open?.value ?? 0) > 0) {
          return fail({
            message: t("errors.stageInUse"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (!stage.isWonStage) {
          const [others] = await tx
            .select({ value: count() })
            .from(crmStages)
            .where(
              and(
                eq(crmStages.companyId, companyId),
                eq(crmStages.isActive, true),
                eq(crmStages.isWonStage, false),
                ne(crmStages.id, stageId),
              ),
            );
          if ((others?.value ?? 0) === 0) {
            return fail({
              message: t("errors.lastStage"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }
        const [archived] = await tx
          .update(crmStages)
          .set({ isActive: false, updatedAt: new Date() })
          .where(eq(crmStages.id, stageId))
          .returning();
        return archived
          ? success({ stage: stageSummary(archived, t) })
          : fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
      });
    } catch (error) {
      logger.error("Failed to archive CRM stage", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
