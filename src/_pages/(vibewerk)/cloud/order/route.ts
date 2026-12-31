import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CloudOrderRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, user, request, logger, locale }) =>
      CloudOrderRepository.placeOrder(
        user,
        data,
        request?.headers,
        logger,
        locale,
      ),
  },
});
