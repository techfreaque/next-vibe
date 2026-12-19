import { describe, expect, it } from "bun:test";

import { DEFAULT_ENDPOINT_TIMEOUT_MS } from "next-vibe/core/definition/create";
import { handlerDeadlineMs } from "next-vibe/core/route/handler";
import { Platform } from "next-vibe/platforms/platforms";

describe("handler deadline", () => {
  it("uses the route default for requests", () => {
    expect(handlerDeadlineMs(undefined, Platform.NEXT_API, undefined)).toBe(
      DEFAULT_ENDPOINT_TIMEOUT_MS,
    );
    expect(handlerDeadlineMs(undefined, Platform.CLI, undefined)).toBe(
      DEFAULT_ENDPOINT_TIMEOUT_MS,
    );
  });

  it("leaves the deadline of a cron run to the task runner", () => {
    expect(handlerDeadlineMs(undefined, Platform.CRON, "task-1")).toBeNull();
    expect(handlerDeadlineMs(undefined, Platform.CRON, undefined)).toBe(
      DEFAULT_ENDPOINT_TIMEOUT_MS,
    );
  });

  it("keeps an explicit endpoint timeout, 0 meaning none", () => {
    expect(handlerDeadlineMs(30_000, Platform.CRON, "task-1")).toBe(30_000);
    expect(handlerDeadlineMs(0, Platform.NEXT_API, undefined)).toBeNull();
  });
});
