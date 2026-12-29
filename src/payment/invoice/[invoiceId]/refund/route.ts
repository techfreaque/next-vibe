import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { InvoiceRefundRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      InvoiceRefundRepository.refund(
        urlPathParams.invoiceId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
