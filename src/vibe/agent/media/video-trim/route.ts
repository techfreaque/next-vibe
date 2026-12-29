/**
 * Video Trim API Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { VideoTrimRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      VideoTrimRepository.trim(
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      ),
  },
});
