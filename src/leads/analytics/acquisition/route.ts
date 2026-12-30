import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AcquisitionReportRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, t, logger, user, platform, locale }) =>
      AcquisitionReportRepository.openDashboard(
        data,
        t,
        logger,
        user,
        platform,
        locale,
      ),
  },
});
