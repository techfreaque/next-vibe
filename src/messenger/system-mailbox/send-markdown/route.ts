import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SystemMailboxRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({
      data,
      user,
      platform,
      request,
      toolExecutionContext,
      logger,
      t,
    }) =>
      await SystemMailboxRepository.sendMarkdownAsSupport(
        data,
        { user, platform, request, toolExecutionContext },
        logger,
        t,
      ),
  },
});
