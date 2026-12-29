import { expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { FIXTURE_REPLAY_HEADER } from "../../../ai-stream/testing/fetch-cache";
import { scopedTranslation } from "../i18n";
import { upscaleWithVenice } from "./venice";

const { t } = scopedTranslation.scopedT(defaultLocale);

it("retries at the Venice rate-limit reset and records both receipts", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const log = spyOn(logger, "error").mockImplementation(() => undefined);
  const send = mock(async () => new Response("result", {
    headers: { "x-venice-request-id": "fixture-replacement" },
  })).mockImplementationOnce(async () => Response.json({
    error: "Rate limit exceeded",
    venice_request_id: "fixture-throttle",
  }, {
    status: 429,
    headers: {
      [FIXTURE_REPLAY_HEADER]: "true",
      "x-ratelimit-reset-requests": String(Date.now() + 5000),
      "retry-after": "0",
    },
  }));
  expect(await upscaleWithVenice({
    providerModel: "upscaler", image: Buffer.from("fixture"), factor: 2,
    logger, t, fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
  })).toMatchObject({ success: true, data: { ok: true, providerJobId: "fixture-replacement" } });
  expect(send).toHaveBeenCalledTimes(2);
  expect(log).toHaveBeenCalledWith("[Upscale] Venice upscale failed", expect.objectContaining({
    status: 429,
    providerJobId: "fixture-throttle",
    replacementProviderJobId: "fixture-replacement",
    retryDelayMs: expect.any(Number),
    recovered: true,
  }));
  const logged = log.mock.calls[0]?.[1];
  expect(
    logged && typeof logged === "object" && "retryDelayMs" in logged
      ? logged.retryDelayMs
      : null,
  ).toBeGreaterThan(0);
});

it("keeps a throttle with no retry hint visible and does not resubmit it", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const log = spyOn(logger, "error").mockImplementation(() => undefined);
  const send = mock(async () => Response.json({ error: "Rate limit exceeded" }, { status: 429 }));
  expect(await upscaleWithVenice({
    providerModel: "upscaler", image: Buffer.from("fixture"), factor: 2,
    logger, t, fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
  })).toMatchObject({ success: true, data: { ok: false, kind: "failed" } });
  expect(send).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith("[Upscale] Venice upscale failed", expect.objectContaining({
    status: 429,
    retryDelayMs: null,
    recovered: false,
  }));
});

it("logs a caller's Stop as a cancellation, not a failed request (prod dX3kFvYWoq12bCKb)", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const controller = new AbortController();
  const send = mock((): Promise<Response> => {
    controller.abort(new Error("user_cancelled"));
    return Promise.reject(controller.signal.reason);
  });
  const result = await upscaleWithVenice({
    providerModel: "upscaler", image: Buffer.from("fixture"), factor: 2,
    logger, t, fetchImpl: Object.assign(send, { preconnect: fetch.preconnect }),
    abortSignal: controller.signal,
  });
  expect(result.success).toBe(false);
  expect(errors).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith("[Upscale] Venice request cancelled by its caller", {
    model: "upscaler", reason: "user_cancelled",
  });
});
