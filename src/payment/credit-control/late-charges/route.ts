import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { CreditControlLateChargesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, logger, locale }) =>
      CreditControlLateChargesRepository.listDrafts(
        user.id,
        data,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, locale }) =>
      CreditControlLateChargesRepository.mutateDraft(
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
