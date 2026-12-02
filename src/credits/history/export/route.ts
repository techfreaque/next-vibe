/**
 * Credit History Export Route Handler
 * GET /credits/history/export
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CreditHistoryExportRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, logger, locale, t }) =>
      CreditHistoryExportRepository.exportCsv(data, user, logger, locale, t),
  },
});
