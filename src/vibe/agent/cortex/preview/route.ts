import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexPreviewRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      CortexPreviewRepository.preview({
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      }),
  },
});
