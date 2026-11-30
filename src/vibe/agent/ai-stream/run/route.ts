/**
 * AI Stream Run Route
 * POST /api/[locale]/agent/ai-stream/run
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { AiStreamRepository } from "../repository";
import { checkRunRootAccess } from "../repository/request-access";
import endpoints from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: async ({
      data,
      user,
      locale,
      logger,
      platform,
      t,
      toolExecutionContext,
    }) =>
      checkRunRootAccess(
        user.isPublic,
        data.rootFolderId,
        toolExecutionContext.callerToolCallId,
        toolExecutionContext.cronTaskId,
        platform,
        logger,
        t,
      ) ??
      AiStreamRepository.runAndWait({
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      }),
  },
});
