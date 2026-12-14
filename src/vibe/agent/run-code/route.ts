import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { RunCodeRepository } from "./repository";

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
      RunCodeRepository.run({
        code: data.code,
        files: data.files,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
        platform,
      }),
  },
});
