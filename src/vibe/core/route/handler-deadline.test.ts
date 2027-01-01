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
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import execDefinitions from "../../agent/cortex/exec/definition";
import migrateDefinitions from "../../database/migrate/definition";
import { success } from "./response.schema";

const admin: JwtPrivatePayloadType = {
  isPublic: false,
  id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a12",
  leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a22",
  roles: [UserPermissionRole.ADMIN],
};

afterEach(() => {
  jest.useRealTimers();
});

describe("handler deadline", () => {
  it("limits callers that wait behind a connection or a turn", () => {
    for (const platform of [Platform.NEXT_API, Platform.AI, Platform.MCP]) {
      expect(handlerDeadlineMs(undefined, platform)).toBe(
        DEFAULT_ENDPOINT_TIMEOUT_MS,
      );
      expect(handlerDeadlineMs(30_000, platform)).toBe(30_000);
      expect(handlerDeadlineMs(0, platform)).toBeNull();
    }
  });

  it("never limits the command line or a scheduled job", () => {
    for (const platform of [
      Platform.CLI,
      Platform.CLI_PACKAGE,
      Platform.CRON,
    ]) {
      expect(handlerDeadlineMs(undefined, platform)).toBeNull();
      expect(handlerDeadlineMs(30_000, platform)).toBeNull();
    }
  });

  const silentCommand = (
    signal: AbortSignal,
    work: Promise<ReturnType<typeof success>>,
  ): ReturnType<ReturnType<typeof createGenericHandler>> =>
    createGenericHandler<CreateApiEndpointAny>({
      endpoint: migrateDefinitions.POST,
      handler: () => work,
    })({
      data: {},
      urlPathParams: {},
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      platform: Platform.CLI,
      user: admin,
      toolExecutionContext: makeHeadlessContext(signal, undefined, "UTC"),
    });

  it("lets a migration on the command line run past the limit", async () => {
    jest.useFakeTimers();
    const work = Promise.withResolvers<ReturnType<typeof success>>();
    const running = silentCommand(new AbortController().signal, work.promise);
    for (let turn = 0; turn < 20; turn++) {
      await Promise.resolve();
      jest.advanceTimersByTime(DEFAULT_ENDPOINT_TIMEOUT_MS);
    }
    work.resolve(
      success({ success: true, migrationsRun: 1, output: "", duration: 1 }),
    );
    expect(await running).toMatchObject({
      success: true,
      data: { migrationsRun: 1 },
    });
  });

  it("ends a silent command on Ctrl+C, as a failure", async () => {
    const interrupt = new AbortController();
    const running = silentCommand(
      interrupt.signal,
      Promise.withResolvers<never>().promise,
    );
    interrupt.abort();
    expect(await running).toMatchObject({ success: false });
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
      user: admin,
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
