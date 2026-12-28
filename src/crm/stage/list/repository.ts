/**
 * CRM Stage List Repository
 * Active stages in pipeline order with their open opportunity count. The
 * first call for a company without stages creates the default pipeline.
 */

import "server-only";

import { and, count, eq } from "drizzle-orm";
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

import { crmOpportunities } from "../../db";
import { OpportunityStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { canWriteCrm, resolveCrmCompany } from "../../shared/access";
import {
  activeStages,
  ensureDefaultStages,
  stageDisplayName,
} from "../shared/stages";
import type {
  CrmStageListRequestOutput,
  CrmStageListResponseOutput,
} from "./definition";

export class CrmStageListRepository {
  static async listStages(
    userId: string,
    data: CrmStageListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmStageListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveCrmCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({
          selectedCompanyId: null,
          canWrite: false,
          stages: [],
        });
      }
      const { companyId, role } = access.data;
      await ensureDefaultStages(companyId);
      const stages = await activeStages(db, companyId);
      const counts = await db
        .select({ stageId: crmOpportunities.stageId, value: count() })
        .from(crmOpportunities)
        .where(
          and(
            eq(crmOpportunities.companyId, companyId),
            eq(crmOpportunities.status, OpportunityStatus.OPEN),
          ),
        )
        .groupBy(crmOpportunities.stageId);
      const openByStage = new Map(
        counts.map((row) => [row.stageId, row.value]),
      );
      return success({
        selectedCompanyId: companyId,
        canWrite: canWriteCrm(role),
        stages: stages.map((stage) => ({
          id: stage.id,
          name: stageDisplayName(stage, t),
          sequence: stage.sequence,
          probability: stage.probability,
          isWonStage: stage.isWonStage,
          isFolded: stage.isFolded,
          openCount: openByStage.get(stage.id) ?? 0,
        })),
      });
    } catch (error) {
      logger.error("Failed to list CRM stages", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
