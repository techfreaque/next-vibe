import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { AdminPayoutsRepository } from "../repository";
import definition from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: async ({ urlPathParams, locale, logger }) =>
      await AdminPayoutsRepository.getPayout(
        urlPathParams.requestId,
        locale,
        logger,
      ),
  },
});
