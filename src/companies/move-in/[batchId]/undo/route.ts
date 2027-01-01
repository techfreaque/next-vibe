import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { MoveInRepository } from "../../repository";
import definition from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      MoveInRepository.undo(user.id, urlPathParams.batchId, logger, locale),
  },
});
