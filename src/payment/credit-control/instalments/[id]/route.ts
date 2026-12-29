import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { InstalmentPlanRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      InstalmentPlanRecordRepository.get(
        user.id,
        urlPathParams.id,
        data.asOfDate,
        logger,
        locale,
      ),
  },
});
