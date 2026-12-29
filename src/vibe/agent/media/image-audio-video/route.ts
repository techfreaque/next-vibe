/**
 * Image + Audio to Video API Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { ImageAudioVideoRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      ImageAudioVideoRepository.create(
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      ),
  },
});
