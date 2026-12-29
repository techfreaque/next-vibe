/**
 * /v1 reliability report route handler
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ApiReliabilityRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    dbPool: "long-running",
    handler: ({ data, user, locale, logger }) =>
      ApiReliabilityRepository.openDashboard(data, user, locale, logger),
  },
});
