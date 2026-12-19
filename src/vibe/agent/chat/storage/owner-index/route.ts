/**
 * Stored-file owner index backfill route handler.
 * Thin wrapper - all logic lives in repository.ts
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { OwnerIndexBackfillRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, toolExecutionContext, logger, locale }) =>
      OwnerIndexBackfillRepository.run(
        data,
        toolExecutionContext.abortSignal,
        logger,
        locale,
      ),
  },
});
