import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TravelOrderWithdrawRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ urlPathParams, user, logger, locale }) =>
      TravelOrderWithdrawRepository.withdraw(
        urlPathParams,
        user.id,
        logger,
        locale,
      ),
  },
});
