import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CloudMineRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ user, logger, locale }) =>
      CloudMineRepository.readInstances(user, logger, locale),
  },
  [Methods.POST]: {
    handler: ({ data, user, request, logger, locale }) =>
      CloudMineRepository.openPayment(
        user,
        data,
        request?.headers,
        logger,
        locale,
      ),
  },
});
