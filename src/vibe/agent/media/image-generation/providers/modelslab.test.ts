import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { httpFailureSource, setHttpSecurityContext } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { agentEnv } from "../../../env";
import {
  providerJobFailures,
  type SlowProviderJob,
} from "../../shared/media-route-failover";
import { isMediaFailureLogged } from "../../shared/media-tool-timing";
import { ApiProvider } from "../../../models/models";
import { imageGenModelDefinitions } from "../models";
import {
  generateImageWithModelsLab,
  MODELSLAB_IMAGE_MODELS,
} from "./modelslab";

const API = "https://modelslab.com/api";
const IMAGE = "https://example.com/image.png";
const locale: CountryLanguage = "en-GLOBAL";
const logger = createEndpointLogger(false, locale);
const originalKey = agentEnv.MODELSLAB_API_KEY;
const requestBody = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]),
);

beforeEach(() => {
  agentEnv.MODELSLAB_API_KEY = "test-key";
});

afterEach(() => {
  agentEnv.MODELSLAB_API_KEY = originalKey;
});

function run(
  providerModel: string,
  responses: Response[],
  options: {
    aspectRatio?: string;
    inputMediaUrl?: string;
    signal?: AbortSignal;
    nextRouteAvailable?: boolean;
    onSlowJob?: (job: SlowProviderJob) => void;
  } = {},
): {
  result: ReturnType<typeof generateImageWithModelsLab>;
  calls: Array<{ url: string; body: z.infer<typeof requestBody> }>;
} {
  const calls: Array<{ url: string; body: z.infer<typeof requestBody> }> = [];
  const fetchImpl = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      calls.push({
        url: String(input),
        body: requestBody.parse(JSON.parse(String(init?.body))),
      });
      return responses.shift() ?? new Response(null, { status: 500 });
    },
    { preconnect: fetch.preconnect },
  );
  const result = generateImageWithModelsLab({
    providerModel,
    prompt: "a blue cube",
    locale,
    logger,
    fetchImpl,
    ...options,
  });
  return { calls, result };
}

function mockResponse(body: Record<string, z.core.util.JSONType>): Response {
  return Response.json(body, {
    headers: { "x-vibe-fixture-replay": "true" },
  });
}

test("every enabled dedicated ModelsLab image model has an API route", () => {
  for (const model of Object.values(imageGenModelDefinitions)) {
    if (model.enabled === false && model.enabledWithoutPrice !== true) {
      continue;
    }
    for (const provider of model.providers) {
      if (provider.apiProvider === ApiProvider.MODELSLAB) {
        expect(MODELSLAB_IMAGE_MODELS.has(provider.providerModel)).toBe(true);
      }
    }
  }
});

test("keeps documented v6 routes and sends pixel dimensions", async () => {
  const { result, calls } = run(
    "z-image-base",
    [mockResponse({ status: "success", id: 991, output: [IMAGE] })],
    { aspectRatio: "16:9" },
  );
  expect(await result).toMatchObject({
    success: true,
    data: { imageUrl: IMAGE, providerJobId: "991", submittedSize: "1024x576" },
  });
  expect(calls).toEqual([
    {
      url: `${API}/v6/images/text2img`,
      body: {
        key: "test-key",
        model_id: "z-image-base",
        prompt: "a blue cube",
        samples: 1,
        num_inference_steps: 30,
        width: 1024,
        height: 576,
      },
    },
  ]);
});

test.each(["9:16", "16:9"])(
  "sends FLUX Pro 1.1 Ultra's %s aspect ratio on the v6 route",
  async (aspectRatio) => {
    const { result, calls } = run(
      "flux-pro-1.1-ultra",
      [mockResponse({ status: "success", id: 992, output: [IMAGE] })],
      { aspectRatio },
    );
    expect(await result).toMatchObject({
      success: true,
      data: { imageUrl: IMAGE, providerJobId: "992", submittedSize: aspectRatio },
    });
    expect(calls).toEqual([
      {
        url: `${API}/v6/images/text2img`,
        body: {
          key: "test-key",
          model_id: "flux-pro-1.1-ultra",
          prompt: "a blue cube",
          samples: 1,
          num_inference_steps: 30,
          aspect_ratio: aspectRatio,
        },
      },
    ]);
  },
);

test("hosted models send model-specific v7 parameters", async () => {
  const runway = run("gen4_image", [
    mockResponse({ status: "success", output: [IMAGE] }),
  ]);
  const wan = run(
    "wan-2.7-t2i",
    [mockResponse({ status: "success", output: [IMAGE] })],
    { aspectRatio: "9:16" },
  );
  expect((await runway.result).success).toBe(true);
  expect(await wan.result).toMatchObject({
    success: true,
    data: { submittedSize: "576x1024" },
  });
  expect(runway.calls[0]).toEqual({
    url: `${API}/v7/images/text-to-image`,
    body: {
      key: "test-key",
      model_id: "gen4_image",
      prompt: "a blue cube",
      aspect_ratio: "1:1",
    },
  });
  expect(wan.calls[0]).toEqual({
    url: `${API}/v7/images/text-to-image`,
    body: {
      key: "test-key",
      model_id: "wan-2.7-t2i",
      prompt: "a blue cube",
      width: 576,
      height: 1024,
    },
  });
});

test.each([
  ["1:1", 1024, 1024],
  ["16:9", 1024, 576],
  ["9:16", 576, 1024],
  ["4:3", 1024, 768],
  ["3:4", 768, 1024],
  ["3:2", 1024, 688],
  ["2:3", 688, 1024],
  ["21:9", 1024, 576],
])(
  "wan-2.7-t2i keeps %s dimensions within ModelsLab's 1024 cap and Wan's 768x768 area floor",
  async (aspectRatio, expectedWidth, expectedHeight) => {
    const { result, calls } = run(
      "wan-2.7-t2i",
      [mockResponse({ status: "success", output: [IMAGE] })],
      { aspectRatio },
    );
    expect(await result).toMatchObject({
      success: true,
      data: { submittedSize: `${expectedWidth}x${expectedHeight}` },
    });
    const width = Number(calls[0]?.body.width);
    const height = Number(calls[0]?.body.height);
    expect(width).toBe(expectedWidth);
    expect(height).toBe(expectedHeight);
    expect(width).toBeLessThanOrEqual(1024);
    expect(height).toBeLessThanOrEqual(1024);
    expect(width % 16).toBe(0);
    expect(height % 16).toBe(0);
    expect(width * height).toBeGreaterThanOrEqual(768 * 768);
  },
);

test("uses Seedream's edit ID and polls the v7 job by ID", async () => {
  const { result, calls } = run(
    "seedream-4.5",
    [
      mockResponse({ status: "processing", id: "job-123", eta: "24" }),
      mockResponse({ status: "processing", id: "job-123" }),
      mockResponse({
        status: "success",
        output: [IMAGE],
        generationTime: 19.5,
        meta: { model_id: "seedream-4.5-i2i" },
      }),
    ],
    { inputMediaUrl: IMAGE, aspectRatio: "16:9" },
  );
  expect(await result).toMatchObject({
    success: true,
    data: {
      imageUrl: IMAGE,
      providerJobId: "job-123",
      jobTiming: {
        submitMs: expect.any(Number),
        pollDelayMs: expect.any(Number),
        pollRequestMs: expect.any(Number),
        pollCount: 2,
        failedPollCount: 0,
        initialEtaSeconds: 24,
        providerGenerationTime: 19.5,
      },
    },
  });
  expect(calls).toEqual([
    {
      url: `${API}/v7/images/image-to-image`,
      body: {
        key: "test-key",
        model_id: "seedream-4.5-i2i",
        prompt: "a blue cube",
        init_image: [IMAGE],
        aspect_ratio: "16:9",
      },
    },
    { url: `${API}/v7/images/fetch/job-123`, body: { key: "test-key" } },
    { url: `${API}/v7/images/fetch/job-123`, body: { key: "test-key" } },
  ]);
});

test("uploads inline references before selecting the Gemini 3.1 edit route", async () => {
  const inputMediaUrl = "data:image/png;base64,AAAA";
  const { result, calls } = run(
    "gemini-3.1-t2i",
    [
      mockResponse({ status: "success", output: [IMAGE] }),
      mockResponse({ status: "success", proxy_links: IMAGE }),
    ],
    { inputMediaUrl },
  );
  expect((await result).success).toBe(true);
  expect(calls).toEqual([
    {
      url: `${API}/v6/base64_to_url`,
      body: { key: "test-key", base64_string: inputMediaUrl },
    },
    {
      url: `${API}/v7/images/image-to-image`,
      body: {
        key: "test-key",
        model_id: "gemini-3.1-i2i",
        prompt: "a blue cube",
        init_image: [IMAGE],
        aspect_ratio: "1:1",
        resolution: "1K",
      },
    },
  ]);
});

test("does not start an edit if the reference upload fails", async () => {
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { result, calls } = run(
    "nano-banana-pro",
    [mockResponse({ status: "error", message: "Invalid image", code: "bad" })],
    { inputMediaUrl: "data:image/png;base64,AAAA" },
  );
  expect((await result).success).toBe(false);
  expect(calls).toHaveLength(1);
  // The 200 body names why the provider refused the image.
  expect(warning).toHaveBeenCalledWith(
    "[ModelsLab Image] Reference upload failed",
    expect.objectContaining({
      status: 200,
      providerStatus: "error",
      providerCode: "bad",
      providerMessage: "Invalid image",
      mimeType: "image/png",
      base64Chars: "data:image/png;base64,AAAA".length,
    }),
  );
});

test("uploads an inline WebP reference as PNG", async () => {
  const { default: sharp } = await import("sharp");
  const webp = await sharp({
    create: {
      width: 4,
      height: 4,
      channels: 3,
      background: { r: 10, g: 20, b: 30 },
    },
  })
    .webp()
    .toBuffer();
  const inputMediaUrl = `data:image/webp;base64,${webp.toString("base64")}`;
  const { result, calls } = run(
    "gemini-3.1-t2i",
    [
      mockResponse({ status: "success", output: [IMAGE] }),
      mockResponse({ status: "success", proxy_links: IMAGE }),
    ],
    { inputMediaUrl },
  );
  expect((await result).success).toBe(true);
  expect(calls[0]?.url).toBe(`${API}/v6/base64_to_url`);
  expect(String(calls[0]?.body.base64_string)).toStartWith(
    "data:image/png;base64,",
  );
});

test("uploads an inline GIF reference as PNG (the upload API rejects GIF)", async () => {
  const { default: sharp } = await import("sharp");
  const gif = await sharp({
    create: {
      width: 4,
      height: 4,
      channels: 3,
      background: { r: 10, g: 20, b: 30 },
    },
  })
    .gif()
    .toBuffer();
  const inputMediaUrl = `data:image/gif;base64,${gif.toString("base64")}`;
  const { result, calls } = run(
    "gemini-3.1-t2i",
    [
      mockResponse({ status: "success", output: [IMAGE] }),
      mockResponse({ status: "success", proxy_links: IMAGE }),
    ],
    { inputMediaUrl },
  );
  expect((await result).success).toBe(true);
  expect(calls[0]?.url).toBe(`${API}/v6/base64_to_url`);
  expect(String(calls[0]?.body.base64_string)).toStartWith(
    "data:image/png;base64,",
  );
});

test("a refused reference upload says so and hands over to the next route", async () => {
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const refused = (): Response =>
    mockResponse({
      status: "error",
      message: "base64 string format not supported",
    });
  const alone = await run("nano-banana-pro", [refused()], {
    inputMediaUrl: "data:image/png;base64,AAAA",
  }).result;
  expect(alone.success).toBe(false);
  if (alone.success) {
    return;
  }
  // The bytes came from this chat: never "deleted or not yours".
  expect(alone.message).toContain("could not read this reference image");
  expect(providerJobFailures(alone)).toBeUndefined();

  const { result, calls } = run("nano-banana-pro", [refused()], {
    inputMediaUrl: "data:image/png;base64,AAAA",
    nextRouteAvailable: true,
  });
  const handedOver = await result;
  expect(handedOver.success).toBe(false);
  expect(calls).toHaveLength(1);
  if (handedOver.success) {
    return;
  }
  expect(providerJobFailures(handedOver)).toEqual([
    expect.objectContaining({
      provider: "ModelsLab",
      stage: "reference-upload",
      httpStatus: 200,
      status: "error",
      message: "base64 string format not supported",
    }),
  ]);
  expect(warning).toHaveBeenCalledWith(
    "[ModelsLab Image] Reference upload failed",
    expect.objectContaining({ providerStatus: "error" }),
  );
});

test("stops when a v6 job reports a final (non provider-side) failure", async () => {
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123 }),
    mockResponse({ status: "error", message: "NSFW content detected" }),
  ]);
  expect((await result).success).toBe(false);
  expect(warning).toHaveBeenCalledWith(
    "[ModelsLab Image] Generation failed while polling",
    expect.objectContaining({
      attempt: 1,
      streamFailureEvidence: {
        submittedJobId: "123",
        reportedJobId: null,
        httpStatus: 200,
        elapsedMs: expect.any(Number),
      },
    }),
  );
  expect(calls[0]?.body).toMatchObject({ width: 1024, height: 1024 });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
  ]);
});

test("reports a rejected poll request without polling again or resubmitting", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123 }),
    new Response(null, { status: 403 }),
  ]);
  expect(await result).toMatchObject({
    success: false,
    message: expect.stringContaining("HTTP 403"),
  });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
  ]);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Poll request rejected",
    expect.objectContaining({
      submittedJobId: "123",
      httpStatus: 403,
      attempt: 1,
    }),
  );
});

test("warns about a slow job, tells the user once and delivers it when ModelsLab finishes", async () => {
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const slowJobs: SlowProviderJob[] = [];
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123, eta: 30 }),
    ...Array.from({ length: 40 }, () =>
      mockResponse({ status: "processing", id: 123, eta: "80" }),
    ),
    mockResponse({ status: "success", id: 123, output: [IMAGE] }),
  ], { onSlowJob: (job) => slowJobs.push(job) });
  expect(await result).toMatchObject({
    success: true,
    data: { imageUrl: IMAGE, providerJobId: "123" },
  });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    ...Array.from({ length: 41 }, () => `${API}/v6/images/fetch/123`),
  ]);
  // The user-facing notice fires once, at the slow point, naming the vendor.
  expect(slowJobs).toEqual([
    expect.objectContaining({ vendor: "ModelsLab", jobId: "123" }),
  ]);
  expect(warning).toHaveBeenCalledTimes(1);
  expect(warning).toHaveBeenCalledWith(
    "[ModelsLab Image] Job still processing after the poll window",
    expect.objectContaining({
      submittedJobId: "123",
      pollAttempts: 40,
      failedPolls: 0,
      lastPollHttpStatus: 200,
      lastEtaSeconds: 80,
      streamFailureEvidence: {
        pollDelayMs: expect.any(Number),
        pollRequestMs: expect.any(Number),
      },
      pollingContinues: true,
    }),
  );
});

test("stops a slow pending job when the caller disconnects", async () => {
  const controller = new AbortController();
  using warning = spyOn(logger, "warn").mockImplementation(() => {
    controller.abort();
  });
  using info = spyOn(logger, "info").mockImplementation(() => undefined);
  const request = new NextRequest("https://example.test/api/image-generation", {
    method: "POST",
  });
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
  const { result, calls } = run(
    "z-image-base",
    [
      mockResponse({ status: "processing", id: 123 }),
      ...Array.from({ length: 40 }, () =>
        mockResponse({ status: "processing", id: 123 }),
      ),
    ],
    { signal: controller.signal },
  );
  const response = await result;
  expect(response).toMatchObject({
    success: false,
    message: expect.stringMatching(/aborted|cancelled/i),
  });
  if (!response.success) {
    // A caller disconnect is not a vendor failure: expected, receipt at info.
    expect(response.expected).toBe(true);
    expect(info).toHaveBeenCalledWith(
      "[ModelsLab Image] Caller disconnected, job receipt kept",
      expect.objectContaining({ providerJobId: "123", pollAttempt: 41 }),
    );
    expect(httpFailureSource(response)).toMatchObject({
      stage: "handler-result",
      denialCode: "modelslab-request-aborted",
      evidence: {
        provider: "ModelsLab",
        transportStage: "poll-delay",
        providerJobId: "123",
        pollAttempt: 41,
        lastHttpStatus: 200,
        callerSignalAborted: true,
      },
    });
  }
  expect(calls).toHaveLength(41);
  expect(warning).toHaveBeenCalledTimes(1);
  } finally {
    setHttpSecurityContext(logger, request.headers);
  }
});

test("reports a poll outage when no fetch confirms the job is processing", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123, eta: 30 }),
    ...Array.from(
      { length: 40 },
      () =>
        new Response(null, {
          status: 503,
          headers: { "x-vibe-fixture-replay": "true" },
        }),
    ),
  ]);
  expect(await result).toMatchObject({
    success: false,
    message: expect.stringContaining("HTTP 503"),
  });
  expect(calls).toHaveLength(41);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Could not confirm the job status",
    expect.objectContaining({
      submittedJobId: "123",
      failedPolls: 40,
      lastPollHttpStatus: 503,
      lastEtaSeconds: 30,
    }),
  );
});

test("resubmits once after a provider-side poll failure and logs the recovery", async () => {
  using info = spyOn(logger, "info").mockImplementation(() => undefined);
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { result, calls } = run("flux-pro-1.1", [
    mockResponse({ status: "processing", id: 123 }),
    mockResponse({
      status: "failed",
      message: "Request failed, try new API call",
    }),
    mockResponse({ status: "processing", id: 124 }),
    mockResponse({ status: "success", output: [IMAGE] }),
  ]);
  expect(await result).toMatchObject({
    success: true,
    data: { imageUrl: IMAGE, providerJobId: "124" },
  });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/124`,
  ]);
  expect(warning).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    "[ModelsLab Image] Recovered after resubmitting",
    expect.objectContaining({
      outcome: "recovered-via-retry",
      attempts: [
        expect.objectContaining({
          stage: "poll",
          status: "failed",
          jobId: "123",
          pollAttempt: 1,
        }),
      ],
    }),
  );
});

test("does not queue a second job after ModelsLab dropped one from its queue (prod 2026-12-26)", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  using warning = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123 }),
    ...Array.from({ length: 40 }, () =>
      mockResponse({ status: "processing", id: 123 }),
    ),
    mockResponse({
      status: "failed",
      message: "Request failed, try new API call",
    }),
  ]);
  expect((await result).success).toBe(false);
  expect(calls.filter(({ url }) => url.endsWith("/text2img"))).toHaveLength(1);
  expect(warning).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Job dropped from the queue after a long wait",
    expect.objectContaining({
      outcome: "queue-expired",
      attempts: [expect.objectContaining({ jobId: "123", pollAttempt: 41 })],
    }),
  );
});

test("hands a provider-side poll failure back when another route serves the model", async () => {
  using info = spyOn(logger, "info").mockImplementation(() => undefined);
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run(
    "z-image-base",
    [
      mockResponse({ status: "processing", id: 123, eta: 80 }),
      mockResponse({
        status: "failed",
        message: "Request failed, try new API call",
      }),
    ],
    { nextRouteAvailable: true },
  );
  const response = await result;
  expect(response.success).toBe(false);
  // No second ModelsLab job: the repository runs the next route.
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
  ]);
  expect(response.success ? undefined : providerJobFailures(response)).toEqual([
    expect.objectContaining({
      provider: "ModelsLab",
      stage: "poll",
      status: "failed",
      jobId: "123",
      pollAttempt: 1,
    }),
  ]);
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    "[ModelsLab Image] Provider-side job failure, next route takes over",
    expect.objectContaining({ outcome: "failover-to-next-route" }),
  );
});

test("keeps a content refusal final even when another route exists", async () => {
  const { result, calls } = run(
    "flux-pro-1.1",
    [
      Response.json(
        {
          status: "error",
          code: "provider_error",
          message:
            "For image generation, please try using models that support broader content capabilities, such as Qwen Image Edit or SDXL Facegen.",
        },
        { status: 400 },
      ),
    ],
    { nextRouteAvailable: true },
  );
  const response = await result;
  expect(response.success).toBe(false);
  expect(calls).toHaveLength(1);
  expect(response.success ? undefined : providerJobFailures(response)).toBe(
    undefined,
  );
});

test("logs one error with both attempts when a provider_error persists", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const providerError = {
    status: "error",
    code: "provider_error",
    message: "Upstream API request failed",
  };
  const { result, calls } = run("flux-pro-1.1", [
    Response.json(providerError, {
      headers: { "cf-ray": "fixture-first-edge" },
    }),
    Response.json(providerError, {
      status: 422,
      headers: { "x-request-id": "fixture-second-request" },
    }),
  ]);
  expect((await result).success).toBe(false);
  expect(calls).toHaveLength(2);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Generation failed after retry",
    expect.objectContaining({
      providerModel: "flux-pro-1.1",
      outcome: "exhausted",
      attempts: [
        expect.objectContaining({
          stage: "submit",
          httpStatus: 200,
          code: "provider_error",
          jobId: null,
          providerRequestId: "fixture-first-edge",
        }),
        expect.objectContaining({
          stage: "submit",
          httpStatus: 422,
          jobId: null,
          providerRequestId: "fixture-second-request",
        }),
      ],
      occurrenceEvidence: expect.objectContaining({
        status: 422,
        providerRequestId: "fixture-second-request",
        previousProviderRequestId: "fixture-first-edge",
      }),
    }),
  );
});

test("does not resubmit a content refusal sent as provider_error", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run("flux-pro-1.1", [
    Response.json(
      {
        status: "error",
        code: "provider_error",
        message:
          "For image generation, please try using models that support broader content capabilities, such as Qwen Image Edit or SDXL Facegen.",
      },
      { status: 400 },
    ),
  ]);
  expect((await result).success).toBe(false);
  expect(calls).toHaveLength(1);
  expect(error).not.toHaveBeenCalled();
});

test("does not resubmit a final submit rejection", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run("flux-pro-1.1", [
    Response.json(
      { status: "error", message: "Invalid prompt" },
      { status: 400 },
    ),
  ]);
  expect((await result).success).toBe(false);
  expect(calls).toHaveLength(1);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Failed to submit request",
    expect.objectContaining({ status: 400 }),
  );
});

test("continues a v6 job when the polling response has a string output", async () => {
  const { result, calls } = run("z-image-base", [
    mockResponse({ status: "processing", id: 123, output: [] }),
    mockResponse({ status: "processing", message: "Try Again", output: "" }),
    mockResponse({ status: "success", output: IMAGE }),
  ]);
  expect(await result).toMatchObject({
    success: true,
    data: { imageUrl: IMAGE },
  });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
    `${API}/v6/images/fetch/123`,
  ]);
});

test("keeps a ModelsLab job with unusable optional proxy links", async () => {
  const { result, calls } = run("z-image-base", [
    mockResponse({
      status: "processing",
      id: 123,
      proxy_links: { pending: true },
    }),
    mockResponse({ status: "success", output: [IMAGE], proxy_links: false }),
  ]);
  expect(await result).toMatchObject({
    success: true,
    data: { imageUrl: IMAGE, providerJobId: "123" },
  });
  expect(calls.map(({ url }) => url)).toEqual([
    `${API}/v6/images/text2img`,
    `${API}/v6/images/fetch/123`,
  ]);
});

test("reports a completed ModelsLab job with no usable image link", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result } = run("z-image-base", [
    mockResponse({ status: "success", id: 123, proxy_links: false }),
  ]);
  const failure = await result;
  expect(!failure.success && isMediaFailureLogged(failure)).toBe(true);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Completed response has no image URL",
    {
      providerModel: "z-image-base",
      streamFailureEvidence: {
        submittedJobId: "123",
        reportedJobId: "123",
        outputCount: 0,
        proxyCount: 0,
      },
    },
  );
});

test("rejects success for a reported model different from the requested model", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result } = run("gen4_image", [
    mockResponse({
      status: "success",
      id: 123,
      output: [IMAGE],
      meta: { model_id: "some-default" },
    }),
  ]);
  const failure = await result;
  expect(!failure.success && isMediaFailureLogged(failure)).toBe(true);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Provider reported a different model",
    {
      requestedModel: "gen4_image",
      reportedModel: "some-default",
      providerJobId: "123",
    },
  );
});

test("rejects unknown models and unsupported reference modes before starting a job", async () => {
  const unknown = run("some-model", []);
  const unsupportedReference = run("gen4_image", [], { inputMediaUrl: IMAGE });
  expect((await unknown.result).success).toBe(false);
  expect((await unsupportedReference.result).success).toBe(false);
  expect(unknown.calls).toHaveLength(0);
  expect(unsupportedReference.calls).toHaveLength(0);
});

test("does not resubmit when ModelsLab asks for another picture or prompt (prod 2026-12-29)", async () => {
  using error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { result, calls } = run("nano-banana-pro", [
    Response.json({
      status: "error",
      code: "provider_error",
      message:
        "The image could not be generated (reason: IMAGE_OTHER). Please adjust the image or prompt and try again.",
    }),
  ]);
  expect(await result).toMatchObject({
    success: false,
    message: expect.stringContaining("adjust the image or prompt"),
  });
  expect(calls).toHaveLength(1);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[ModelsLab Image] Provider rejected the request",
    expect.objectContaining({ outcome: "needs-another-request" }),
  );
});
