import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { CortexRevisionsRepository } from "../repository";
import definitions from "./definition";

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
      CortexRevisionsRepository.restore({
        user,
        locale,
        revisionId: data.revisionId,
        beforeChange: data.beforeChange,
        logger,
        t,
        toolExecutionContext,
        platform,
      }),
  },
});
