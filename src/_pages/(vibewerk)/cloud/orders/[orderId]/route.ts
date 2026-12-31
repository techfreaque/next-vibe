import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CloudOrderDetailRepository } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, logger, locale }) =>
      CloudOrderDetailRepository.read(urlPathParams.orderId, logger, locale),
  },
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      CloudOrderDetailRepository.update(
        urlPathParams.orderId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
