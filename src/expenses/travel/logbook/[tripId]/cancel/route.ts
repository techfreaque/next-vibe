import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VehicleTripCancelRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      VehicleTripCancelRepository.cancel(
        data,
        urlPathParams,
        user.id,
        logger,
        locale,
      ),
  },
});
