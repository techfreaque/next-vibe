/**
 * CRM Opportunity Lost Repository
 * Closes an open deal as lost with the reason; probability drops to 0.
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
import { runOpportunityAction } from "../../shared/action";
import type {
  CrmOpportunityLostRequestOutput,
  CrmOpportunityLostResponseOutput,
} from "./definition";

export class CrmOpportunityLostRepository {
  static async lostOpportunity(
    opportunityId: string,
    userId: string,
    data: CrmOpportunityLostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmOpportunityLostResponseOutput>> {
    return runOpportunityAction(
      opportunityId,
      userId,
      logger,
      locale,
      "lose",
      async ({ tx, opportunity, t }) => {
        const reason = data.lostReason.trim();
        if (!reason) {
          return fail({
            message: t("errors.lostReasonRequired"),
            errorType: ErrorResponseTypes.BAD_REQUEST,
          });
        }
        if (opportunity.status === OpportunityStatus.LOST) {
          return fail({
            message: t("errors.alreadyLost"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (opportunity.status === OpportunityStatus.WON) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const now = new Date();
        await tx
          .update(crmOpportunities)
          .set({
            status: OpportunityStatus.LOST,
            probability: 0,
            lostReason: reason,
            lostAt: now,
            wonAt: null,
            updatedAt: now,
          })
          .where(eq(crmOpportunities.id, opportunity.id));
        return undefined;
      },
    );
  }
}
