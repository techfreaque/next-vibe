/**
 * CRM Opportunity Get Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmOpportunityGetRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      CrmOpportunityGetRepository.getOpportunity(
        urlPathParams.opportunityId,
        user.id,
        logger,
        locale,
      ),
  },
});
