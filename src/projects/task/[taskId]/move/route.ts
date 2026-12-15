/**
 * Task Move Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TaskMoveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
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
      TaskMoveRepository.moveTask(
        urlPathParams.taskId,
        data,
        user.id,
        platform,
        logger,
        locale,
        {
          user,
          platform,
          request,
          toolExecutionContext,
        },
      ),
  },
});
