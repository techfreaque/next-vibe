import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { SupplierCostAutomationRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger }) =>
      SupplierCostAutomationRepository.run(data, user, locale, logger),
  },
});
