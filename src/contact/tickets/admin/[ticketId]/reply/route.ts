import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SupportTicketRepository } from "../../../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({
      data,
      urlPathParams,
      user,
      platform,
      request,
      toolExecutionContext,
      logger,
      locale,
      t,
    }) =>
      SupportTicketRepository.replyAdmin(
        data,
        urlPathParams,
        { user, platform, request, toolExecutionContext },
        logger,
        t,
        locale,
      ),
  },
});
