/**
 * Sales Order Cancel Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SalesOrderCancelRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      SalesOrderCancelRepository.cancelOrder(
        urlPathParams.orderId,
        user.id,
        logger,
        locale,
      ),
  },
});
