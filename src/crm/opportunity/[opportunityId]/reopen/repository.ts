/**
 * CRM Opportunity Reopen Repository
 * Back to OPEN in its stage with that stage's probability. A deal that sits
 * in the won stage goes to the last open stage before it.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { crmOpportunities } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { activeStages } from "../../../stage/shared/stages";
import { runOpportunityAction } from "../../shared/action";
import type { CrmOpportunityReopenResponseOutput } from "./definition";

export class CrmOpportunityReopenRepository {
  static async reopenOpportunity(
    opportunityId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityReopenResponseOutput>> {
    return runOpportunityAction(
      opportunityId,
      userId,
      logger,
      locale,
      "reopen",
      async ({ tx, opportunity, companyId, t }) => {
        if (opportunity.status === OpportunityStatus.OPEN) {
          return fail({
            message: t("errors.alreadyOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const stages = await activeStages(tx, companyId);
        const index = stages.findIndex(
          (stage) => stage.id === opportunity.stageId,
        );
        const current = stages[index];
        const target =
          current && !current.isWonStage
            ? current
            : (stages
                .slice(0, index < 0 ? stages.length : index)
                .findLast((stage) => !stage.isWonStage) ??
              stages.find((stage) => !stage.isWonStage));
        if (!target) {
          return fail({
            message: t("errors.lastStage"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        await tx
          .update(crmOpportunities)
          .set({
            status: OpportunityStatus.OPEN,
            stageId: target.id,
            probability: target.probability,
            wonAt: null,
            lostAt: null,
            lostReason: null,
            updatedAt: new Date(),
          })
          .where(eq(crmOpportunities.id, opportunity.id));
        return undefined;
      },
    );
  }
}
