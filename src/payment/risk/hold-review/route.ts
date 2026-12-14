import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { WhopPaymentRulesRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint,
  [Methods.POST]: {
    handler: async ({ data, logger, t }) =>
      await WhopPaymentRulesRepository.run(data, logger, t),
  },
});
