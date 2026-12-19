import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import apiUnlockWaitOverrideEndpoints from "./definition";
import { ApiUnlockWaitOverrideRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: apiUnlockWaitOverrideEndpoints,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, logger, t }) =>
      ApiUnlockWaitOverrideRepository.get(data.userId, logger, t),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, t }) =>
      ApiUnlockWaitOverrideRepository.set(user, data, logger, t),
  },
});
