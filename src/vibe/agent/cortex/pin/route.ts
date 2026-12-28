import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexPinRepository } from "./repository";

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
      CortexPinRepository.setPin({
        user,
        toolExecutionContext,
        locale,
        path: data.path,
        pinned: data.pinned,
        platform,
        changeId: data.changeId,
        logger,
        t,
      }),
  },
});
