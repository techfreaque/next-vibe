import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexProposeRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, locale, toolExecutionContext, t }) =>
      CortexProposeRepository.approve({
        data,
        locale,
        toolExecutionContext,
        t,
      }),
  },
});
