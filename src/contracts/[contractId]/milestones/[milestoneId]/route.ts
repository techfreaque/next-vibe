import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { MilestoneActionRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      MilestoneActionRepository.act(
        urlPathParams.contractId,
        urlPathParams.milestoneId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
