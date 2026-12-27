import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { sweepWhopHolds } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint,
  [Methods.POST]: {
    handler: async ({ data, logger, locale, t }) =>
      await sweepWhopHolds(data.dryRun, logger, locale, t),
  },
});
