import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AuditControlsResolveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ urlPathParams, data, user, logger, locale }) =>
      AuditControlsResolveRepository.resolve(
        urlPathParams.findingId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
