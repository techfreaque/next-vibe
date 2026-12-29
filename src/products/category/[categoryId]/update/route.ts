import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CategoryUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, logger, user, locale }) =>
      CategoryUpdateRepository.update(
        urlPathParams.categoryId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
