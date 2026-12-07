/**
 * Supplier Credit Note: allocate route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditAllocateRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorCreditAllocateRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
