/**
 * Sales Order Invoice Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SalesOrderInvoiceRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      SalesOrderInvoiceRepository.invoice(
        urlPathParams.orderId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
