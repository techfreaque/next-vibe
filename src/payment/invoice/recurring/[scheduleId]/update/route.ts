import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { RecurringUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      RecurringUpdateRepository.updateSchedule(
        urlPathParams.scheduleId,
        user,
        data,
        logger,
        locale,
      ),
  },
});
