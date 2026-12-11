import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { GeneralLedgerRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: async ({ data, logger, user, locale }) =>
      await GeneralLedgerRepository.getGeneralLedger(
        data,
        logger,
        user,
        locale,
      ),
  },
});
