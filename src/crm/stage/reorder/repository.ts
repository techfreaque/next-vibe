/**
 * CRM Stage Reorder Repository
 * The request lists every active stage once; sequences become 10, 20, 30...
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

import { crmStages } from "../../db";
import { scopedTranslation } from "../../i18n";
import { authorizeCrmCompany } from "../../shared/access";
import { activeStages } from "../shared/stages";
import { stageSummary } from "../shared/summary";
import type {
  CrmStageReorderRequestOutput,
  CrmStageReorderResponseOutput,
} from "./definition";

export class CrmStageReorderRepository {
  static async reorderStages(
    userId: string,
    data: CrmStageReorderRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmStageReorderResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeCrmCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      return await db.transaction(async (tx) => {
        const stages = await activeStages(tx, companyId);
        const ids = new Set(stages.map((stage) => stage.id));
        if (
          new Set(data.stageIds).size !== data.stageIds.length ||
          data.stageIds.length !== ids.size ||
          data.stageIds.some((id) => !ids.has(id))
        ) {
          return fail({
            message: t("errors.reorderMismatch"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        const now = new Date();
        for (const [index, id] of data.stageIds.entries()) {
          await tx
            .update(crmStages)
            .set({ sequence: (index + 1) * 10, updatedAt: now })
            .where(
              and(eq(crmStages.id, id), eq(crmStages.companyId, companyId)),
            );
        }
        const ordered = await activeStages(tx, companyId);
        return success({
          stages: ordered.map((stage) => stageSummary(stage, t)),
        });
      });
    } catch (error) {
      logger.error("Failed to reorder CRM stages", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
