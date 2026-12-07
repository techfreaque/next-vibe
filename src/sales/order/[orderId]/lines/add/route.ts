/**
 * Sales Order Line Add Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SalesOrderLineAddRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      SalesOrderLineAddRepository.addLine(
        urlPathParams.orderId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
