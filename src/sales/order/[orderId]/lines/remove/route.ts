/**
 * Sales Order Line Remove Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SalesOrderLineRemoveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      SalesOrderLineRemoveRepository.removeLine(
        urlPathParams.orderId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
