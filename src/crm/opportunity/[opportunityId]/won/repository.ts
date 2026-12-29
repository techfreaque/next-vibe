/**
 * CRM Opportunity Won Repository
 * Wins the deal: status WON, 100 %, and it moves to the company's won stage
 * when one exists.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { OpportunityStatus } from "../../../enum";
import { runOpportunityAction } from "../../shared/action";
import { winDeal } from "../../shared/quote";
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
      async ({ tx, opportunity, t }) => {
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
        await winDeal(tx, opportunity);
        return undefined;
      },
    );
  }
}
