import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexProtectRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({
      data,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
    }) =>
      CortexProtectRepository.setProtection({
        user,
        toolExecutionContext,
        locale,
        path: data.path,
        protectionMode: data.protectionMode,
        platform,
        changeId: data.changeId,
        logger,
        t,
      }),
  },
});
