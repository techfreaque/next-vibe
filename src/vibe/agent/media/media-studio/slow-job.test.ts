import { afterEach, describe, expect, it, jest, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { ControlSignals } from "next-vibe/execute-tool/repository/control-signals";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inFlightRequests from "next-vibe/platforms/web/in-flight-requests";
import {
  inFlightRequestCount,
  trackInFlightRequest,
} from "next-vibe/platforms/web/in-flight-requests";

import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";

import { MediaStudioRepository } from "./repository";
import { ApiProvider } from "../../models/models";
import { recordMediaProviderAnswer } from "../shared/media-request-trace";

const user = {
  isPublic: false as const,
  id: "22222222-2222-4222-8222-222222222222",
  leadId: "11111111-1111-4111-8111-111111111111",
  roles: [],
};

const context = {
  ...rootlessToolExecutionContext(),
  cronTaskId: "autopilot-test",
  threadId: "33333333-3333-4333-8333-333333333333",
  callerToolCallId: "call-video",
};

const base = {
  user,
  model: "hailuo-2-3-fast-i2v",
  title: "clip",
  settings: { prompt: "clip" },
  locale: defaultLocale,
  logger: createEndpointLogger(false, defaultLocale),
};

afterEach(() => {
  jest.useRealTimers();
  mock.restore();
});

describe("slow media jobs", () => {
  it("moves a slow clip of a scheduled run to the background (prod 2026-12-24)", async () => {
    const warn = spyOn(base.logger, "warn").mockReturnValue(undefined);
    const delivered = Promise.withResolvers<void>();
    const deliver = spyOn(ControlSignals, "deliver").mockImplementation(() => {
      delivered.resolve();
    });
    jest.useFakeTimers();
    const job = Promise.withResolvers<null>();
    const run = MediaStudioRepository.run({
      ...base,
      save: false,
      kind: "video",
      toolExecutionContext: { ...context, requestId: "media-request" },
      generate: async ({ recordProviderJobId }) => {
        recordProviderJobId?.("first-job", ApiProvider.OPENROUTER);
        recordProviderJobId?.("replacement-job", ApiProvider.MODELSLAB);
        const running = new Response(null);
        recordMediaProviderAnswer(running, "processing");
        recordMediaProviderAnswer(new Response(null, { status: 503 }));
        await job.promise;
        return success({ videoUrl: "/clip.mp4" });
      },
    });
    try {
      jest.advanceTimersByTime(9 * 60_000);
      expect(deliver).not.toHaveBeenCalled();
      jest.advanceTimersByTime(60_000);
      await delivered.promise;
      expect(warn).toHaveBeenCalledWith(
        "[MediaStudio] Provider job slow",
        {
          kind: "video",
          model: base.model,
          apiProvider: ApiProvider.MODELSLAB,
          providerJobId: "replacement-job",
          lastProviderAnswer: {
            state: "temporary-error",
            httpStatus: 503,
            providerStatus: null,
          },
          requestId: "media-request",
          saveToStudio: false,
        },
      );
      expect(deliver).toHaveBeenCalledTimes(1);
      expect(deliver.mock.calls[0]?.slice(0, 2)).toEqual([
        "call-video",
        "wakeUp",
      ]);
    } finally {
      job.resolve(null);
    }
    expect(await run).toMatchObject({ success: true });
  });

  it("leaves a live chat's slow call to the person", async () => {
    const deliver = spyOn(ControlSignals, "deliver").mockReturnValue(undefined);
    jest.useFakeTimers();
    const job = Promise.withResolvers<null>();
    const run = MediaStudioRepository.run({
      ...base,
      save: false,
      kind: "image",
      toolExecutionContext: { ...context, cronTaskId: undefined },
      generate: async () => {
        await job.promise;
        return success({ imageUrl: "/image.png" });
      },
    });
    jest.advanceTimersByTime(30 * 60_000);
    job.resolve(null);
    expect((await run).success).toBe(true);
    expect(deliver).not.toHaveBeenCalled();
  });

  it("lets the Studio page go while the run stays counted for a drain (prod 2026-12-26)", async () => {
    const endRequest = trackInFlightRequest({
      endpoint: "vibe/agent/image-generation",
      method: "POST",
      requestId: null,
    });
    const before = inFlightRequestCount();
    jest.useFakeTimers();
    const job = Promise.withResolvers<null>();
    const released = Promise.withResolvers<void>();
    const holdInFlightRequest = inFlightRequests.holdInFlightRequest;
    spyOn(inFlightRequests, "holdInFlightRequest").mockImplementation(() => {
      const release = holdInFlightRequest();
      return () => {
        release();
        released.resolve();
      };
    });
    let generations = 0;
    const run = MediaStudioRepository.run({
      ...base,
      save: true,
      kind: "image",
      toolExecutionContext: rootlessToolExecutionContext(),
      generate: async () => {
        generations++;
        await job.promise;
        // A refusal is never saved, so this test needs no database row.
        return success({ imageUrl: "" }, { isErrorResponse: true });
      },
    });
    try {
      jest.advanceTimersByTime(2 * 60_000);
      expect(await run).toMatchObject({
        success: false,
        expected: true,
        errorType: ErrorResponseTypes.STILL_RUNNING,
        message: scopedTranslation.scopedT(defaultLocale).t("runContinues"),
      });
      endRequest();
      expect(inFlightRequestCount()).toBe(before);
    } finally {
      endRequest();
      job.resolve(null);
    }
    await released.promise;
    expect(inFlightRequestCount()).toBe(before - 1);
    expect(generations).toBe(1);
  });
});
