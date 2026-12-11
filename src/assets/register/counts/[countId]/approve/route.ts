import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AssetCountApproveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      AssetCountApproveRepository.approve(
        urlPathParams.countId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
