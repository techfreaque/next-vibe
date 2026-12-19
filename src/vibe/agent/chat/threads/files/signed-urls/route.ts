/**
 * Signed chat file links route handler.
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SignedChatFileUrlsRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, locale, request }) =>
      SignedChatFileUrlsRepository.sign(data, user, logger, locale, request),
  },
});
