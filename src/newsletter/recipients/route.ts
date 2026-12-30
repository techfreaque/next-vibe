import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { listNewsletterRecipients, saveReaderPreference } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger }) =>
      saveReaderPreference(data, user, locale, logger),
  },
  [Methods.GET]: {
    handler: ({ data, user, locale, logger }) =>
      listNewsletterRecipients(data, user, locale, logger),
  },
});
