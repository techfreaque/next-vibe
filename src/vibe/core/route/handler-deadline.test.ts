import { afterEach, describe, expect, it, jest } from "bun:test";

import { DEFAULT_ENDPOINT_TIMEOUT_MS } from "next-vibe/core/definition/create";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { scopedTranslation } from "next-vibe/core/i18n/shared";
import {
  createGenericHandler,
  handlerDeadlineMs,
  trackHandlerAbort,
} from "next-vibe/core/route/handler";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import execDefinitions from "../../agent/cortex/exec/definition";

afterEach(() => {
  jest.useRealTimers();
});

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

  it("tells the caller how long it waited for a silent handler", async () => {
    jest.useFakeTimers();
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint: execDefinitions.POST,
      handler: () => {
        jest.advanceTimersByTime(DEFAULT_ENDPOINT_TIMEOUT_MS);
        return Promise.withResolvers<never>().promise;
      },
    });
    const logger = createEndpointLogger(false, defaultLocale);
    logger.error = (): void => undefined;
    const result = await handler({
      data: { path: "/ssh/fixture", command: "sleep 100" },
      urlPathParams: {},
      locale: defaultLocale,
      logger,
      platform: Platform.AI,
      user: {
        isPublic: false,
        id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a12",
        leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a22",
        roles: [UserPermissionRole.ADMIN],
      },
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(result).toMatchObject({
      success: false,
      message: scopedTranslation
        .scopedT(defaultLocale)
        .t("errors.handlerDeadlineDetail", {
          seconds: DEFAULT_ENDPOINT_TIMEOUT_MS / 1000,
        }),
    });
    expect(httpFailureSource(result)?.stage).toBe("handler-deadline");
    // The handler wrote the row, the HTTP layer adds none.
    if (!("success" in result) || result.success) {
      expect.unreachable("the handler never answered");
    }
    expect(hasReportedHttpRefusal(result)).toBe(true);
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
