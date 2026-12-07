/**
 * CRM Opportunity Move Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmOpportunityMoveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      CrmOpportunityMoveRepository.moveOpportunity(
        urlPathParams.opportunityId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
