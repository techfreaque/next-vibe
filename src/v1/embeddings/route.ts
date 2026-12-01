import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import v1EmbeddingsEndpoints from "./definition";
import { V1EmbeddingsRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: v1EmbeddingsEndpoints,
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
      V1EmbeddingsRepository.embed({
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
