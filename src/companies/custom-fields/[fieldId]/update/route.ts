import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CustomFieldUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      CustomFieldUpdateRepository.update(
        urlPathParams.fieldId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
