import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { clearRunOrderMarks } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, locale, logger, toolExecutionContext }) =>
      clearRunOrderMarks(
        data,
        locale,
        logger,
        toolExecutionContext.abortSignal,
      ),
  },
});
