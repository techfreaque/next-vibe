import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { DebtPostInstalmentRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ urlPathParams, data, user, logger, locale }) =>
      DebtPostInstalmentRepository.postInstalment(
        { ...data, ...urlPathParams },
        user.id,
        logger,
        locale,
      ),
  },
});
