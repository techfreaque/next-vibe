import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { DimensionRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      DimensionRecordRepository.get(
        urlPathParams.id,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
