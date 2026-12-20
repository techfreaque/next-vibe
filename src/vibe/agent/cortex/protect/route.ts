import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexProtectRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, locale, logger, platform, t }) =>
      CortexProtectRepository.setProtection({
        userId: user.id,
        locale,
        path: data.path,
        protectionMode: data.protectionMode,
        platform,
        logger,
        t,
      }),
  },
});
