/**
 * Audio Concat API Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { AudioConcatRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      AudioConcatRepository.concat(
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      ),
  },
});
