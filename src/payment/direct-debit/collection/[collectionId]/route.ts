import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CollectionRecordRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ urlPathParams, user, logger, locale }) =>
      CollectionRecordRepository.get(
        urlPathParams.collectionId,
        user.id,
        logger,
        locale,
      ),
  },
});
