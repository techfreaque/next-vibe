/**
 * AI Stream Incognito Resume Route Handler
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AiStreamResumeRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, t, logger, locale }) =>
      AiStreamResumeRepository.getPendingDelivery(
        data,
        user,
        t,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, t, logger }) =>
      AiStreamResumeRepository.acknowledgeDelivery(data, user, t, logger),
  },
});
