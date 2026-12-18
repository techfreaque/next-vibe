/**
 * Large chat uploads route handler.
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ChatUploadsRepository } from "./repository";

export const { POST, PUT, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, t }) =>
      ChatUploadsRepository.start(data, user, logger, t),
  },
  [Methods.PUT]: {
    email: undefined,
    handler: ({ data, user, logger, t }) =>
      ChatUploadsRepository.part(data, user, logger, t),
  },
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ data, user, logger, t }) =>
      ChatUploadsRepository.complete(data, user, logger, t),
  },
});
