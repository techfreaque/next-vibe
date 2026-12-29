/**
 * CRM Opportunity Move Repository
 * Moving into the won stage wins the deal; lost deals must be reopened first.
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

import { crmOpportunities, crmStages } from "../../../db";
import { OpportunityStatus } from "../../../enum";
import { findStage } from "../../../stage/shared/stages";
import { runOpportunityAction } from "../../shared/action";
import { moveValues } from "../../shared/records";
import type {
  CrmOpportunityMoveRequestOutput,
  CrmOpportunityMoveResponseOutput,
} from "./definition";

export class CrmOpportunityMoveRepository {
  static async moveOpportunity(
    opportunityId: string,
    userId: string,
    data: CrmOpportunityMoveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityMoveResponseOutput>> {
    return runOpportunityAction(
      opportunityId,
      userId,
      logger,
      locale,
      "move",
      async ({ tx, opportunity, companyId, t }) => {
        if (opportunity.status === OpportunityStatus.LOST) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const target = await findStage(tx, companyId, data.stageId, t);
        if (!target) {
          return fail({
            message: t("errors.stageNotFound"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        const [current] = await tx
          .select()
          .from(crmStages)
          .where(eq(crmStages.id, opportunity.stageId));
        await tx
          .update(crmOpportunities)
          .set(moveValues(opportunity, current, target, data.probability))
          .where(eq(crmOpportunities.id, opportunity.id));
        return undefined;
      },
    );
  }
}
