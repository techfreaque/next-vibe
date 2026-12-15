/**
 * Support ticket auto-resolve route (cron task + manual admin trigger)
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SupportTicketRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({
      data,
      user,
      platform,
      request,
      toolExecutionContext,
      logger,
      t,
    }) =>
      SupportTicketRepository.autoResolveStale(data, logger, t, {
        user,
        platform,
        request,
        toolExecutionContext,
      }),
  },
});
