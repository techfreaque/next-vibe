/**
 * Public Quote View Route
 * Unauthenticated: the HMAC token replaces the session.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { EstimatePublicViewRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ urlPathParams, data, logger, locale }) =>
      EstimatePublicViewRepository.getPublicEstimate(
        urlPathParams.estimateId,
        data.token,
        logger,
        locale,
      ),
  },
});
