import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { openErrorPartitionStatus } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({
      data,
      user,
      locale,
      logger,
      t,
      toolExecutionContext: context,
    }) =>
      openErrorPartitionStatus(
        data,
        { user, locale },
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
