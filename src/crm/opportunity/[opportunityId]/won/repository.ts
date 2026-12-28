/**
 * CRM Opportunity Won Repository
 * Wins the deal: status WON, 100 %, and it moves to the company's won stage
 * when one exists.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { crmOpportunities, crmStages } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { runOpportunityAction } from "../../shared/action";
import type { CrmOpportunityWonResponseOutput } from "./definition";

export class CrmOpportunityWonRepository {
  static async wonOpportunity(
    opportunityId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityWonResponseOutput>> {
    return runOpportunityAction(
      opportunityId,
      userId,
      logger,
      locale,
      "win",
      async ({ tx, opportunity, companyId, t }) => {
        if (opportunity.status === OpportunityStatus.WON) {
          return fail({
            message: t("errors.alreadyWon"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (opportunity.status === OpportunityStatus.LOST) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const [wonStage] = await tx
          .select({ id: crmStages.id })
          .from(crmStages)
          .where(
            and(
              eq(crmStages.companyId, companyId),
              eq(crmStages.isActive, true),
              eq(crmStages.isWonStage, true),
            ),
          )
          .orderBy(asc(crmStages.sequence))
          .limit(1);
        const now = new Date();
        await tx
          .update(crmOpportunities)
          .set({
            status: OpportunityStatus.WON,
            probability: 100,
            stageId: wonStage?.id ?? opportunity.stageId,
            wonAt: now,
            lostAt: null,
            lostReason: null,
            updatedAt: now,
          })
          .where(eq(crmOpportunities.id, opportunity.id));
        return undefined;
      },
    );
  }
}
