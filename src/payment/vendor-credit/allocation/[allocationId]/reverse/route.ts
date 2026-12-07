/**
 * Supplier Credit Note: allocationReverse route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorCreditAllocationReverseRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      VendorCreditAllocationReverseRepository.run(
        urlPathParams.allocationId,
        user.id,
        logger,
        locale,
      ),
  },
});
