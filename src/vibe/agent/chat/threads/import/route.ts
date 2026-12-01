/**
 * Chat History Import Route Handler
 * POST /vibe/agent/chat/threads/import
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ChatImportRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, locale, t }) =>
      ChatImportRepository.importChats(data, user, logger, locale, t),
  },
});
