import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { MediaOwnerFilesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, logger, t }) =>
      MediaOwnerFilesRepository.list(data, logger, t),
  },
  [Methods.POST]: {
    handler: ({
      data,
      user,
      platform,
      request,
      toolExecutionContext,
      logger,
      t,
    }) =>
      MediaOwnerFilesRepository.createLink(
        data,
        { user, platform, request, toolExecutionContext },
        logger,
        t,
      ),
  },
});
