/**
 * Support ticket mail sync route (cron task + manual admin trigger/backfill)
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SupportTicketMailSyncRepository } from "./repository";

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
      SupportTicketMailSyncRepository.run(
        data,
        { user, platform, request, toolExecutionContext },
        logger,
        t,
      ),
  },
});
