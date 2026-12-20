import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { PaymentAttemptDossierRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, logger, t }) =>
      await PaymentAttemptDossierRepository.get(data, logger, t),
  },
});
