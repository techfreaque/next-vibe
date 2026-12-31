/**
 * Export My Data Route Handler
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { ExportMyDataRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale, platform, request, t }) =>
      ExportMyDataRepository.exportResponse(
        user,
        logger,
        t,
        request ? data.download : undefined,
        locale,
        platform,
      ),
  },
});
