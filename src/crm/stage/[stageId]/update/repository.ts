/**
 * CRM Stage Update Repository
 * A renamed default stage keeps the new name in every locale.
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

import { crmStages } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { authorizeCrmRecord } from "../../../shared/access";
import { stageSummary } from "../../shared/summary";
import type {
  CrmStageUpdateRequestOutput,
  CrmStageUpdateResponseOutput,
} from "./definition";

export class CrmStageUpdateRepository {
  static async updateStage(
    stageId: string,
    userId: string,
    data: CrmStageUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmStageUpdateResponseOutput>> {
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
      const companyId = access.data.companyId;
      const updated = await db.transaction(async (tx) => {
        // Reopen and the pipeline need at least one active stage that is not
        // the won stage: lock the company's stages while checking.
        const stages = await tx
          .select({
            id: crmStages.id,
            isWonStage: crmStages.isWonStage,
            isActive: crmStages.isActive,
          })
          .from(crmStages)
          .where(eq(crmStages.companyId, companyId))
          .for("update");
        if (
          data.isWonStage === true &&
          !stages.some(
            (row) => row.id !== stageId && row.isActive && !row.isWonStage,
          )
        ) {
          return "lastStage" as const;
        }
        const [row] = await tx
          .update(crmStages)
          .set({
            ...(data.name !== undefined
              ? { name: data.name, nameKey: null }
              : {}),
            ...(data.probability !== undefined
              ? { probability: data.probability }
              : {}),
            ...(data.isWonStage !== undefined
              ? { isWonStage: data.isWonStage }
              : {}),
            ...(data.isFolded !== undefined ? { isFolded: data.isFolded } : {}),
            updatedAt: new Date(),
          })
          .where(
            and(eq(crmStages.id, stageId), eq(crmStages.companyId, companyId)),
          )
          .returning();
        return row;
      });
      if (updated === "lastStage") {
        return fail({
          message: t("errors.lastStage"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const stage = updated;
      if (!stage) {
        return fail({
          message: t("errors.stageNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({ stage: stageSummary(stage, t) });
    } catch (error) {
      logger.error("Failed to update CRM stage", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
