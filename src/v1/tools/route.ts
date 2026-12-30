import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import v1ToolsEndpoints from "./definition";
import { V1ToolsRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: v1ToolsEndpoints,
  [Methods.GET]: {
    email: undefined,
    handler: ({ locale, t, logger }) =>
      V1ToolsRepository.list(locale, t, logger),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({
      data,
      user,
      locale,
      logger,
      request,
      t,
      toolExecutionContext,
    }) =>
      V1ToolsRepository.call({
        data,
        user,
        locale,
        logger,
        request,
        t,
        toolExecutionContext,
      }),
  },
});
