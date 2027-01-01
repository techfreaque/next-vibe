/**
 * Browser sign-in - Route Handler
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import signInEndpoints from "./definition";
import { BrowserRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: signInEndpoints,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, t, logger, platform, toolExecutionContext }) =>
      BrowserRepository.signIn(
        data,
        t,
        logger,
        platform,
        toolExecutionContext.threadId,
      ),
  },
});
