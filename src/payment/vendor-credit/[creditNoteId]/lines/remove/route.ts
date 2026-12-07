/**
 * Supplier Credit Note: lineRemove route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditLineRemoveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorCreditLineRemoveRepository.run(
        urlPathParams.creditNoteId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
