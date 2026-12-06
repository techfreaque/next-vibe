import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { JournalTemplatesRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      JournalTemplatesRepository.list(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      JournalTemplatesRepository.save(data, user.id, logger, locale),
  },
});
