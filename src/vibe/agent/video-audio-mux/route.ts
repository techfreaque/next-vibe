/**
 * Video + Audio Mux API Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { VideoAudioMuxRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger, t, toolExecutionContext }) =>
      VideoAudioMuxRepository.mux(
        data,
        user,
        locale,
        logger,
        t,
        toolExecutionContext,
      ),
  },
});
