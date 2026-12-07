import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { OpeningBalanceRepository } from "../../repository";
import definition from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      OpeningBalanceRepository.reverse(
        urlPathParams.importId,
        data.confirmed,
        user.id,
        logger,
        locale,
      ),
  },
});
