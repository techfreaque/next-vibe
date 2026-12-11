/**
 * Apply Supplier Advance Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { BillApplyAdvanceRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      BillApplyAdvanceRepository.getAdvance(
        user.id,
        urlPathParams,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      BillApplyAdvanceRepository.applyAdvance(
        user.id,
        urlPathParams,
        data,
        logger,
        locale,
      ),
  },
});
