import { describe, expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as aiStreamTranslation } from "../../agent/ai-stream/stream/i18n";
import { openMediaCalls } from "../../agent/media/shared/media-call-scope";
import { STILL_BEING_MADE } from "../tool-cancel";
import { LocalControl } from "./local-control";

describe("LocalControl.deriveAbortSignal", () => {
  it("stops the call with the turn's own abort reason", () => {
    const stream = new AbortController();
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      new AbortController(),
    );
    const reason = new Error("loop_stop");
    stream.abort(reason);
    expect(handler.signal.aborted).toBe(true);
    expect(handler.signal.reason).toBe(reason);
  });

  it("keeps a call converted to the background running when the turn ends (prod 2026-12-17)", () => {
    const stream = new AbortController();
    const perCall = new AbortController();
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      perCall,
    );
    handler.releaseFromStream();
    stream.abort(new Error("loop_stop"));
    expect(handler.signal.aborted).toBe(false);
    // The task watchdog / an admin cancel still reaches it.
    const cancel = new Error("cancelled by admin");
    perCall.abort(cancel);
    expect(handler.signal.aborted).toBe(true);
    expect(handler.signal.reason).toBe(cancel);
  });

  it("starts aborted when the turn already ended", () => {
    const stream = new AbortController();
    stream.abort(new Error("superseded"));
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      new AbortController(),
    );
    expect(handler.signal.aborted).toBe(true);
  });
});

describe("LocalControl.settle cancel", () => {
  it("answers a stopped call as cancelled, never as a bare Forbidden (prod 2026-12-18 2e6715a5)", async () => {
    const perCallAbort = new AbortController();
    // The target never finishes on its own: only the cancel settles the race.
    const execPromise = new Promise<ResponseType<WidgetData>>(() => undefined);
    const result = await LocalControl.settle({
      control: { signal: Promise.resolve("cancel"), cancel: () => undefined },
      execPromise,
      perCallAbort,
      releaseFromStream: () => undefined,
      enclosingCall: {},
      ctx: {
        toolName: "ai-run",
        user: { id: "u", leadId: "u", isPublic: false, roles: [] },
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: rootlessToolExecutionContext(),
        platform: Platform.AI,
      },
      input: {},
      controlCallId: "call-1",
    });
    expect(perCallAbort.signal.aborted).toBe(true);
    expect(result?.success).toBe(false);
    if (result && !result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
      expect(result.message).toBe(
        aiStreamTranslation.scopedT(defaultLocale).t("errors.userDeclinedTool"),
      );
      expect(result.message).not.toBe("Forbidden");
    }
  });
});

describe("LocalControl.settle on a media call", () => {
  it("does not call it cancelled once its provider has the request", async () => {
    const toolMessageId = crypto.randomUUID();
    openMediaCalls().set(toolMessageId, {
      ordered: true,
      callOff: () => undefined,
    });
    const result = await LocalControl.settle({
      control: { signal: Promise.resolve("cancel"), cancel: () => undefined },
      execPromise: Promise.withResolvers<ResponseType<WidgetData>>().promise,
      perCallAbort: new AbortController(),
      releaseFromStream: () => undefined,
      enclosingCall: { toolMessageId },
      ctx: {
        toolName: "generate_image",
        user: { id: "u", leadId: "u", isPublic: false, roles: [] },
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: rootlessToolExecutionContext(),
        platform: Platform.AI,
      },
      input: {},
      controlCallId: "call-2",
    });
    openMediaCalls().delete(toolMessageId);
    expect(result).toMatchObject({
      success: false,
      message: STILL_BEING_MADE,
    });
  });
});
