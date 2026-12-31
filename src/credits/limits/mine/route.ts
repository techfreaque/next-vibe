import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { CreditLimitsRepository } from "../repository";
import endpoints from "./definition";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ user }) => CreditLimitsRepository.getMine(user),
  },
  [Methods.POST]: {
    handler: ({ data, user, logger, locale, t }) =>
      CreditLimitsRepository.requestLimit(data, user, logger, locale, t),
  },
});
