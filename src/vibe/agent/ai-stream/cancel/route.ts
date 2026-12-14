/**
 * AI Stream Cancel Route Handler
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { cancelRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, t, logger, locale, toolExecutionContext }) =>
      cancelRepository.cancelStream(
        data,
        user,
        t,
        logger,
        locale,
        !toolExecutionContext.remoteHttpDispatch &&
          !toolExecutionContext.remoteOriginInstanceId &&
          !toolExecutionContext.relayReceiver,
      ),
  },
});
