import "server-only";

import { Methods } from "../../../core/definition/enums";
import { endpointsHandler } from "../../../core/route/multi";
import endpoints from "./definition";
import { SetupRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: async ({ user, locale, logger, t }) =>
      await SetupRepository.getSetup(user, locale, logger, t),
  },
  [Methods.POST]: {
    handler: async ({ data, user, request, platform, locale, logger, t }) =>
      await SetupRepository.createFirstAdmin(data, {
        user,
        request,
        platform,
        locale,
        logger,
        t,
      }),
  },
});
