import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { Environment } from "next-vibe/env/env-util";

import {
  fixtureScopeOf,
  readFixturePrefix,
  resolveFixtureRootThreadId,
} from "./fetch-cache";

/**
 * Is this execution part of a fixture run (recording or replaying)?
 *
 * Local work whose output feeds a content-addressed recording uses it to stay
 * deterministic, so the recording pass and every replay send the same request
 * (run_code pins the sandbox wall clock: an xlsx stamps its creation time, and
 * the file's size lands in the embedded Cortex document). Always false in
 * prod: the fixture engine only runs in dev/test.
 */
export async function isFixtureRun(
  toolExecutionContext: Partial<
    Pick<ToolExecutionContext, "fixtureScopeId" | "threadId" | "parentThreadId">
  >,
): Promise<boolean> {
  const env = coreEnv.NODE_ENV;
  if (env !== Environment.DEVELOPMENT && env !== Environment.TEST) {
    return false;
  }
  // An explicit E2E scope wins over the thread (createFixtureFetch does the same).
  const scopeId =
    fixtureScopeOf(toolExecutionContext) ??
    (toolExecutionContext.threadId
      ? await resolveFixtureRootThreadId(
          toolExecutionContext.threadId,
          toolExecutionContext.parentThreadId,
        )
      : null);
  return scopeId !== null && (await readFixturePrefix(scopeId)) !== null;
}
