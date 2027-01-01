import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { DatevImportRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, user, logger, locale }) =>
      DatevImportRepository.importFile(data, user.id, logger, locale),
  },
});
