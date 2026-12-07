/**
 * Supplier Credit Note: update route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorCreditUpdateRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
