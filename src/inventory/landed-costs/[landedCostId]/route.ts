import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { LandedCostsRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ urlPathParams, user, logger, locale }) =>
      LandedCostsRepository.get(
        urlPathParams.landedCostId,
        user.id,
        logger,
        locale,
      ),
  },
});
