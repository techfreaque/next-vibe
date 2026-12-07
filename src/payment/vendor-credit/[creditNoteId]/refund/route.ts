/**
 * Supplier Credit Note: refund route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditRefundRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorCreditRefundRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
