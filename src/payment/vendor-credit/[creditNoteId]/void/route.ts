/**
 * Supplier Credit Note: void route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditVoidRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      VendorCreditVoidRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        logger,
        locale,
      ),
  },
});
