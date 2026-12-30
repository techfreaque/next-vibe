import "server-only";

import { Methods } from "../../../core/definition/enums";
import { endpointsHandler } from "../../../core/route/multi";
import { SenseDashboardRepository } from "../repository";
import definitions from "./definition";

export const { PUT, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PUT]: {
    handler: ({ data, user, locale, platform, logger }) =>
      SenseDashboardRepository.save(data, { user, locale, platform }, logger),
  },
});
