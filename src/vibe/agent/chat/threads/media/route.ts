import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ThreadMediaRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    // No threadId: the chat the tool runs in (AI); CLI/MCP/web name one.
    handler: async ({ data, user, logger, locale, t, toolExecutionContext }) =>
      await ThreadMediaRepository.list(
        { ...data, threadId: data.threadId ?? toolExecutionContext.threadId },
        user,
        logger,
        locale,
        t,
      ),
  },
});
