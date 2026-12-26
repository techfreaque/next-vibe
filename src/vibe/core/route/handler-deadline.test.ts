import { describe, expect, it } from "bun:test";

import { DEFAULT_ENDPOINT_TIMEOUT_MS } from "next-vibe/core/definition/create";
import {
  handlerDeadlineMs,
  trackHandlerAbort,
} from "next-vibe/core/route/handler";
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

  it("measures request and tool aborts independently", () => {
    const request = new AbortController();
    const tool = new AbortController();
    let time = 10;
    const requestAbort = trackHandlerAbort(request.signal, time, () => time);
    const toolAbort = trackHandlerAbort(tool.signal, time, () => time);

    time = 30;
    request.abort();
    expect(requestAbort.elapsedMs()).toBe(20);
    expect(toolAbort.elapsedMs()).toBeNull();

    time = 50;
    tool.abort();
    expect(toolAbort.elapsedMs()).toBe(40);
    requestAbort.stop();
    toolAbort.stop();
  });

  it("distinguishes a pre-aborted handler from a late disconnect", () => {
    const abort = new AbortController();
    const lateAbort = trackHandlerAbort(abort.signal, 0);
    lateAbort.stop();
    abort.abort();

    expect(lateAbort.elapsedMs()).toBeNull();
    expect(trackHandlerAbort(abort.signal, 10).elapsedMs()).toBe(0);
    expect(trackHandlerAbort(undefined, 10).elapsedMs()).toBeNull();
  });
});
