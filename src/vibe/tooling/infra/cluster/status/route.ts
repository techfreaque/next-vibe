import "server-only";

import { Methods } from "../../../../core/definition/enums";
import { endpointsHandler } from "../../../../core/route/multi";
import clusterStatusEndpoints from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: clusterStatusEndpoints,
  [Methods.GET]: {
    handler: async ({ data, user, locale, logger, t }) =>
      (await import("./repository")).ClusterStatusRepository.open(
        data,
        { user, locale },
        logger,
        t,
      ),
  },
});
