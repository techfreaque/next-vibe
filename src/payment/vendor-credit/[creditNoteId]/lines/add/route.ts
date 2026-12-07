/**
 * Supplier Credit Note: lineAdd route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditLineAddRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorCreditLineAddRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
