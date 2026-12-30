import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { openDeployStatus } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      openDeployStatus(
        data,
        { user, locale },
        logger,
        t,
        toolExecutionContext.abortSignal,
      ),
  },
});
