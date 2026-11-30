/**
 * Lead Retention Cleanup Route Handler
 * Thin wrapper - all logic lives in repository.ts
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { LeadRetentionCleanupRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({
      data,
      cronTaskId,
      platform,
      toolExecutionContext,
      logger,
      locale,
    }) =>
      LeadRetentionCleanupRepository.cleanup(
        data,
        platform,
        cronTaskId,
        toolExecutionContext.abortSignal,
        logger,
        locale,
      ),
  },
});
