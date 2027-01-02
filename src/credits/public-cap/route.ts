/**
 * Public Free-Tier Daily Cap Route Handler
 * /api/credits/public-cap
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PublicCapRepository } from "./repository";
import { PublicCapDashboardRepository } from "./repository/dashboard";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale, t }) =>
      PublicCapDashboardRepository.open(data, user, logger, locale, t),
  },
  [Methods.POST]: {
    handler: async ({ data: { capAmount, ...settings }, logger, t }) =>
      PublicCapRepository.updateCap(capAmount, logger, t, settings),
  },
});
