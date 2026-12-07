/**
 * Mutual AR/AP Offsetting Post / Reverse Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { MutualOffsetPostRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      MutualOffsetPostRepository.postOrReverseOffset(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
      ),
  },
});
