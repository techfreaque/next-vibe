import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SupportTicketRepository } from "../../repository";
import definitions from "./definition";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, logger, t }) =>
      SupportTicketRepository.getAdmin(urlPathParams, logger, t),
  },
  [Methods.PATCH]: {
    handler: ({
      data,
      urlPathParams,
      user,
      platform,
      request,
      toolExecutionContext,
      logger,
      t,
    }) =>
      SupportTicketRepository.updateAdmin(data, urlPathParams, logger, t, {
        user,
        platform,
        request,
        toolExecutionContext,
      }),
  },
});
