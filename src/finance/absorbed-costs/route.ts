/**
 * Absorbed provider cost - Route
 * Server-only.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AbsorbedCostsRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    dbPool: "long-running",
    handler: ({ data, user, locale, logger }) =>
      AbsorbedCostsRepository.openDashboard(data, user, locale, logger),
  },
});
