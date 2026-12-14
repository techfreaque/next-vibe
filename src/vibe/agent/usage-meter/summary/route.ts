import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { AgentUsageSummaryRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ user, logger, t, toolExecutionContext }) =>
      AgentUsageSummaryRepository.get({
        user,
        logger,
        t,
        inboundRemoteLoad: Boolean(
          toolExecutionContext.remoteHttpDispatch ||
          toolExecutionContext.remoteOriginInstanceId ||
          toolExecutionContext.relayReceiver,
        ),
      }),
  },
});
