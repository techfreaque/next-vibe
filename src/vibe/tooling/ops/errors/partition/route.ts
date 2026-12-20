import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { readErrorPartitionStatus } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ logger, t, toolExecutionContext: context }) =>
      readErrorPartitionStatus(
        logger,
        t,
        context.abortSignal,
        Boolean(
          context.remoteHttpDispatch ||
          context.remoteOriginInstanceId ||
          context.relayReceiver,
        ),
      ),
  },
});
