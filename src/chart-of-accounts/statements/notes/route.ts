import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { StatementNotesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, logger, user, locale }) =>
      StatementNotesRepository.getNotes(data, logger, user, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, logger, user, locale }) =>
      StatementNotesRepository.saveNotes(data, logger, user, locale),
  },
});
