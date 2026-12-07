/**
 * Public Quote Accept Route
 * Unauthenticated: the HMAC token replaces the session.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { EstimatePublicAcceptRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, data, logger, locale }) =>
      EstimatePublicAcceptRepository.acceptEstimate(
        urlPathParams.estimateId,
        data.token,
        { name: data.name },
        logger,
        locale,
      ),
  },
});
