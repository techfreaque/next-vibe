import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { AccrualsRunRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, platform, logger, locale }) =>
      AccrualsRunRepository.runDue({
        userId: user.id,
        userRoles: user.roles,
        platform,
        data,
        logger,
        locale,
      }),
  },
});
