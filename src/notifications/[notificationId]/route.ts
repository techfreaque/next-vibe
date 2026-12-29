import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { NotificationRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, t }) =>
      NotificationRecordRepository.get(
        urlPathParams.notificationId,
        user,
        logger,
        t,
      ),
  },
});
