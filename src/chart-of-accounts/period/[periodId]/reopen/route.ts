import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CoaPeriodReopenRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      CoaPeriodReopenRepository.reopenPeriod(
        urlPathParams.periodId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
