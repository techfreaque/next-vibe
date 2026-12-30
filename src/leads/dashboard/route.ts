/**
 * Leads Dashboard Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import leadsDashboardDefinitions from "./definition";
import { LeadsDashboardRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: leadsDashboardDefinitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, user, locale, logger, t }) =>
      LeadsDashboardRepository.openDashboard(data, user, locale, logger, t),
  },
});
