import { afterEach, describe, expect, it, jest, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { ControlSignals } from "next-vibe/execute-tool/repository/control-signals";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  inFlightRequestCount,
  trackInFlightRequest,
} from "next-vibe/platforms/web/in-flight-requests";

import { scopedTranslation } from "@/_pages/create/i18n";

import { MediaStudioRepository } from "./repository";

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
    const deliver = spyOn(ControlSignals, "deliver").mockReturnValue(undefined);
    jest.useFakeTimers();
    const job = Promise.withResolvers<null>();
    const run = MediaStudioRepository.run({
      ...base,
      save: false,
      kind: "video",
      toolExecutionContext: context,
      generate: async () => {
        await job.promise;
        return success({ videoUrl: "/clip.mp4" });
      },
    });
    jest.advanceTimersByTime(9 * 60_000);
    expect(deliver).not.toHaveBeenCalled();
    jest.advanceTimersByTime(60_000);
    jest.useRealTimers();
    await Bun.sleep(20);
    expect(deliver).toHaveBeenCalledTimes(1);
    expect(deliver.mock.calls[0]?.slice(0, 2)).toEqual(["call-video", "wakeUp"]);
    // The job itself goes on and still delivers.
    job.resolve(null);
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
    jest.useRealTimers();
    await Bun.sleep(20);
    expect(deliver).not.toHaveBeenCalled();
    job.resolve(null);
    expect((await run).success).toBe(true);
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
    jest.advanceTimersByTime(2 * 60_000);
    jest.useRealTimers();
    expect(await run).toMatchObject({
      success: false,
      expected: true,
      message: scopedTranslation.scopedT(defaultLocale).t("runContinues"),
    });
    endRequest();
    expect(inFlightRequestCount()).toBe(before);
    job.resolve(null);
    await Bun.sleep(20);
    expect(inFlightRequestCount()).toBe(before - 1);
    expect(generations).toBe(1);
  });
});
