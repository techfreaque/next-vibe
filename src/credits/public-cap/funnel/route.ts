/**
 * Free-Tier Funnel API Route
 * GET/POST /api/[locale]/credits/public-cap/funnel
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { FreeTierFunnelRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ user, locale, logger, t }) =>
      FreeTierFunnelRepository.getState(user, locale, logger, t),
  },
  [Methods.POST]: {
    handler: ({ data, user, logger, t }) =>
      FreeTierFunnelRepository.record(data, user, logger, t),
  },
});
