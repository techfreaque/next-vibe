import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { getCodingAgentUsage } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: async ({ data, toolExecutionContext }) =>
      await getCodingAgentUsage(data, toolExecutionContext.abortSignal),
  },
});
