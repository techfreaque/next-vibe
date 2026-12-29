import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { RecurringGetRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      RecurringGetRepository.getSchedule(
        urlPathParams.scheduleId,
        user.id,
        logger,
        locale,
      ),
  },
});
