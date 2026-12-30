import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AbuseReportRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, t, user, locale, logger }) =>
      AbuseReportRepository.openDashboard(data, t, user, locale, logger),
  },
});
