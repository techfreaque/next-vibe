import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { getAiProviders, saveAiProviderKey } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: async ({ data, toolExecutionContext }) =>
      await getAiProviders(data, toolExecutionContext.abortSignal),
  },
  [Methods.PATCH]: {
    handler: async ({ data, user, logger, locale }) =>
      await saveAiProviderKey(data, user, logger, locale),
  },
});
