import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import {
  getUsagePolicySettings,
  updateUsagePolicySettings,
} from "./repository";

export const { GET, PUT, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: async ({ data, locale, toolExecutionContext }) =>
      await getUsagePolicySettings(
        data,
        toolExecutionContext.abortSignal,
        locale,
      ),
  },
  [Methods.PUT]: {
    handler: async ({ data, locale }) =>
      await updateUsagePolicySettings(data, locale),
  },
});
