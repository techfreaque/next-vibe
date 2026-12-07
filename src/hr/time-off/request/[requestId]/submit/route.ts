/**
 * Time Off Request Submit Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TimeOffRequestSubmitRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      TimeOffRequestSubmitRepository.submitRequest(
        urlPathParams.requestId,
        undefined,
        user.id,
        logger,
        locale,
      ),
  },
});
