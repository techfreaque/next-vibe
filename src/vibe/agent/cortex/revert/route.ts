import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexRevertRepository } from "./repository";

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
      CortexRevertRepository.revert({
        user,
        locale,
        revisionId: data.revisionId,
        force: data.force,
        logger,
        t,
        toolExecutionContext,
        platform,
      }),
  },
});
