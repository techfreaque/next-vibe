/**
 * Thread Export Route Handler
 * GET /agent/chat/threads/[threadId]/export
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ThreadExportRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({
      data,
      request,
      urlPathParams,
      user,
      locale,
      logger,
      platform,
    }) =>
      ThreadExportRepository.exportResponse({
        download: request ? data.download : undefined,
        format: data.format,
        threadId: urlPathParams.threadId,
        user,
        locale,
        logger,
        platform,
      }),
  },
});
