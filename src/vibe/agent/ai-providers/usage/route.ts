import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { openProviderUsage } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: async ({
      data,
      user,
      locale,
      platform,
      logger,
      t,
      toolExecutionContext,
    }) =>
      await openProviderUsage(
        data,
        { user, locale, platform },
        logger,
        t,
        toolExecutionContext.abortSignal,
      ),
  },
});
