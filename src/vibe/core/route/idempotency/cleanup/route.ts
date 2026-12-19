/**
 * Idempotency claim cleanup route handler. Thin wrapper: the logic lives in
 * repository.ts.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { IdempotencyCleanupRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ logger, t, toolExecutionContext }) =>
      await IdempotencyCleanupRepository.cleanup(logger, t, {
        signal: toolExecutionContext.abortSignal,
      }),
  },
});
