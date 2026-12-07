/**
 * CRM Opportunity Quote Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmOpportunityQuoteRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, user, logger, locale }) =>
      CrmOpportunityQuoteRepository.quoteOpportunity(
        urlPathParams.opportunityId,
        user.id,
        logger,
        locale,
      ),
  },
});
