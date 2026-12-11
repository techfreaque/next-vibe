/**
 * 2026-12-11 hardening: outside development/test a task id always carries a
 * random tail, so two turns with the same provider toolCallId (a per-turn
 * counter for some providers) never share one task row.
 */
import { afterEach, describe, expect, it } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { Environment } from "next-vibe/env/env-util";

import { generateTaskId } from "./task-id";

const originalEnv = coreEnv.NODE_ENV;
const options = {
  toolCallId: "functions.execute-tool:0",
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
};

afterEach(() => {
  Object.assign(coreEnv, { NODE_ENV: originalEnv });
});

describe("generateTaskId", () => {
  it("stays deterministic for fixture replay in test", () => {
    Object.assign(coreEnv, { NODE_ENV: Environment.TEST });
    expect(generateTaskId("local-bg", options)).toBe(
      "local-bg-functions-execute-tool-0",
    );
  });

  it("adds a random tail in production", () => {
    Object.assign(coreEnv, { NODE_ENV: Environment.PRODUCTION });
    const first = generateTaskId("local-bg", options);
    const second = generateTaskId("local-bg", options);
    expect(first.startsWith("local-bg-functions-execute-tool-0-")).toBe(true);
    expect(first).not.toBe(second);
  });
});
