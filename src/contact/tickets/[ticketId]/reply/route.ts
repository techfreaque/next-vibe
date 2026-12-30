import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SupportTicketRepository } from "../../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({
      data,
      urlPathParams,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
    }) =>
      SupportTicketRepository.replyOwn(
        data,
        urlPathParams,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      ),
  },
});
