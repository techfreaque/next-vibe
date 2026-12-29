import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexSaveMediaRepository } from "./repository";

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
      CortexSaveMediaRepository.saveMedia({
        user,
        locale,
        source: data.source,
        path: data.path,
        title: data.title,
        changeId: data.changeId,
        logger,
        t,
        toolExecutionContext,
        platform,
      }),
  },
});
