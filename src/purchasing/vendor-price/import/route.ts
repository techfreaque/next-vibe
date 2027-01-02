/**
 * DATANORM Import Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { DatanormImportRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, user, logger, locale }) =>
      DatanormImportRepository.importFiles(user.id, data, logger, locale),
  },
});
