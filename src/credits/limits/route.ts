import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { CreditLimitsRepository } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: { handler: () => CreditLimitsRepository.getSettings() },
  [Methods.PATCH]: {
    handler: ({ data, t }) => CreditLimitsRepository.changeSettings(data, t),
  },
});
