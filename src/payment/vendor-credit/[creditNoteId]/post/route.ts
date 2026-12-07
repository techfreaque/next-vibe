/**
 * Supplier Credit Note: post route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditPostRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      VendorCreditPostRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        logger,
        locale,
      ),
  },
});
