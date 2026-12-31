import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { CreditLimitsRepository } from "../../repository";
import endpoints from "./definition";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ urlPathParams, t }) =>
      CreditLimitsRepository.getUserLimits(urlPathParams.userId, t),
  },
  [Methods.PATCH]: {
    handler: ({ urlPathParams, data, user, logger, t }) =>
      CreditLimitsRepository.changeUserLimits(
        urlPathParams.userId,
        data,
        user,
        logger,
        t,
      ),
  },
});
