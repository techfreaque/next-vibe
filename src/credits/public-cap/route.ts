/**
 * Public Free-Tier Daily Cap Route Handler
 * /api/credits/public-cap
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PublicCapRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale, t }) =>
      PublicCapRepository.openDashboard(data, user, logger, locale, t),
  },
  [Methods.POST]: {
    handler: async ({ data: { capAmount, ...settings }, logger, t }) =>
      PublicCapRepository.updateCap(capAmount, logger, t, settings),
  },
});
