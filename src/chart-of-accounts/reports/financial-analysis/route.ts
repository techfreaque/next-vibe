import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { FinancialAnalysisRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: async ({ data, logger, user, locale }) =>
      FinancialAnalysisRepository.getFinancialAnalysis(
        data,
        logger,
        user,
        locale,
      ),
  },
});
