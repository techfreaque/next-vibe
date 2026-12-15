/**
 * Task Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TaskUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({
      data,
      urlPathParams,
      user,
      logger,
      locale,
      platform,
      request,
      toolExecutionContext,
    }) =>
      TaskUpdateRepository.updateTask(
        urlPathParams.taskId,
        data,
        user.id,
        platform,
        logger,
        locale,
        { user, platform, request, toolExecutionContext },
      ),
  },
});
