import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexUploadRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, locale, logger, toolExecutionContext, platform }) =>
      CortexUploadRepository.upload({
        data,
        user,
        locale,
        logger,
        toolExecutionContext,
        platform,
      }),
  },
});
