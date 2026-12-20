import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { LeadTrackingRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, request, locale, user, logger, platform, t }) =>
      LeadTrackingRepository.handleTrackingRequest(
        data,
        request,
        platform,
        locale,
        user,
        logger,
        t,
      ),
  },
});
