/**
 * CRM Opportunity Reopen Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmOpportunityReopenRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, user, logger, locale }) =>
      CrmOpportunityReopenRepository.reopenOpportunity(
        urlPathParams.opportunityId,
        user.id,
        logger,
        locale,
      ),
  },
});
