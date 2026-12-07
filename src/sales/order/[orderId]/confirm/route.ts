/**
 * Sales Order Confirm Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SalesOrderConfirmRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      SalesOrderConfirmRepository.confirmOrder(
        urlPathParams.orderId,
        user.id,
        logger,
        locale,
      ),
  },
});
