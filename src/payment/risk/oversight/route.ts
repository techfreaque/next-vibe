import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { PaymentRiskOversightRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, locale, logger, t }) =>
      PaymentRiskOversightRepository.openDashboard(
        data,
        user,
        locale,
        logger,
        t,
      ),
  },
});
