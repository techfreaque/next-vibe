import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../../env";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import { MediaJobPoll } from "../../shared/media-job-poll";
import { pendingVideoJobId } from "./pending-job";
import { generateVideoWithVenice } from "./venice";

interface RecordedCall {
  url: string;
  method: string;
  body: Record<string, JsonValue> | undefined;
}

/** Scripted fetch: each call takes the next response, every call is recorded. */
function scriptedFetch(responses: (Response | Error)[]): {
  fetchImpl: typeof globalThis.fetch;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  const queue = [...responses];
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const body =
      typeof init?.body === "string" ? parseJsonData(init.body) : null;
    calls.push({
      url:
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url,
      method: init?.method ?? "GET",
      body:
        body !== null && typeof body === "object" && !Array.isArray(body)
          ? body
          : undefined,
    });
    const outcome = queue.shift();
    return outcome instanceof Error
      ? Promise.reject(outcome)
      : (outcome ?? new Response("{}", { status: 500 }));
  };
  const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
  return { fetchImpl, calls };
}

const json = (body: JsonValue, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      // Collapse pollDelay to 10ms (same marker a fixture replay carries).
      "x-vibe-fixture-replay": "true",
    },
  });

const mp4 = (): Response =>
  new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
    status: 200,
    headers: { "content-type": "video/mp4", "x-vibe-fixture-replay": "true" },
  });

const logger = createEndpointLogger(false, "en-GLOBAL");

const baseParams: {
  providerModel: string;
  prompt: string;
  durationSeconds: number;
  locale: CountryLanguage;
} = {
  providerModel: "seedance-2-5-flash-text-to-video-basic",
  prompt: "a cat on a skateboard",
  durationSeconds: 4,
  locale: "en-GLOBAL",
};

describe("generateVideoWithVenice", () => {
  const originalKey = agentEnv.VENICE_AI_API_KEY;
  beforeEach(() => {
    agentEnv.VENICE_AI_API_KEY = "local-provider-fixture";
  });
  afterEach(() => {
    agentEnv.VENICE_AI_API_KEY = originalKey;
  });

  test.each([undefined, "   "])(
    "skips video dispatch when the instance key is missing or blank (%s)",
    async (apiKey) => {
      agentEnv.VENICE_AI_API_KEY = apiKey;
      const { fetchImpl, calls } = scriptedFetch([]);
      const result = await generateVideoWithVenice({
        ...baseParams,
        logger,
        fetchImpl,
      });
      expect(result.success).toBe(false);
      expect(calls).toHaveLength(0);
    },
  );

  test("text-to-video: queue, poll, inline mp4 bytes", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: baseParams.providerModel, queue_id: "q1" }),
      json({
        status: "PROCESSING",
        average_execution_time: 1,
        execution_duration: 1,
      }),
      mp4(),
    ]);
    const result = await generateVideoWithVenice({
      ...baseParams,
      aspectRatio: "16:9",
      resolution: "480p",
      generateAudio: true,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.mimeType).toBe("video/mp4");
    expect(result.data.videoBytes.byteLength).toBe(8);
    expect(result.data.providerJobId).toBe("q1");
    expect(result.data.jobTiming).toMatchObject({
      submitMs: expect.any(Number),
      pollDelayMs: expect.any(Number),
      pollRequestMs: expect.any(Number),
      pollCount: 2,
      failedPollCount: 0,
      providerGenerationTime: 1,
    });
    expect(calls[0]?.url).toBe("https://api.venice.ai/api/v1/video/queue");
    expect(calls[0]?.body).toEqual({
      model: "seedance-2-5-flash-text-to-video-basic",
      prompt: "a cat on a skateboard",
      duration: "4s",
      resolution: "480p",
      aspect_ratio: "16:9",
      audio: true,
    });
    expect(calls[1]?.body?.queue_id).toBe("q1");
    expect(calls[1]?.body?.delete_media_on_completion).toBe(true);
  });

  test("a seed image switches to the image-to-video id, no aspect ratio", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({
        model: "seedance-2-5-flash-image-to-video-basic",
        queue_id: "q2",
      }),
      mp4(),
    ]);
    const result = await generateVideoWithVenice({
      ...baseParams,
      aspectRatio: "16:9",
      inputImageUrl: "data:image/png;base64,AAAA",
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    expect(calls[0]?.body?.model).toBe(
      "seedance-2-5-flash-image-to-video-basic",
    );
    expect(calls[0]?.body?.image_url).toBe("data:image/png;base64,AAAA");
    expect(calls[0]?.body?.aspect_ratio).toBeUndefined();
  });

  test("Wan 3.0 image-to-video sends the adaptive aspect ratio Venice requires", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: "wan-3-0-image-to-video", queue_id: "q5" }),
      mp4(),
    ]);
    const result = await generateVideoWithVenice({
      ...baseParams,
      providerModel: "wan-3-0-text-to-video",
      durationSeconds: 5,
      aspectRatio: "16:9",
      resolution: "480p",
      generateAudio: true,
      inputImageUrl: "data:image/jpeg;base64,AAAA",
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    expect(calls[0]?.body).toEqual({
      model: "wan-3-0-image-to-video",
      prompt: "a cat on a skateboard",
      duration: "5s",
      resolution: "480p",
      aspect_ratio: "adaptive",
      audio: true,
      image_url: "data:image/jpeg;base64,AAAA",
    });
  });

  test.each([2.6, null])(
    "keeps the Wan 3.0 billing quote (%s) separate from the generation response",
    async (quote) => {
      const { fetchImpl } = scriptedFetch([
        new Response(JSON.stringify({ queue_id: "quoted-job" })),
        mp4(),
      ]);
      const pricing = scriptedFetch([json({ quote })]);
      const wait = spyOn(MediaJobPoll.prototype, "wait").mockResolvedValue(
        undefined,
      );
      try {
        const result = await generateVideoWithVenice({
          ...baseParams,
          providerModel: "wan-3-0-text-to-video",
          inputImageUrl: "data:image/png;base64,AAAA",
          durationSeconds: 10,
          resolution: "1080p",
          logger,
          fetchImpl,
          fetchQuote: pricing.fetchImpl,
        });
        expect(result).toMatchObject({
          success: true,
          data: {
            providerJobId: "quoted-job",
            quotedUpstreamCostUsd: quote ?? undefined,
          },
        });
        expect(pricing.calls).toEqual([
          {
            url: "https://api.venice.ai/api/v1/video/quote",
            method: "POST",
            body: {
              model: "wan-3-0-image-to-video",
              duration: "10s",
              resolution: "1080p",
              aspect_ratio: "adaptive",
              audio: true,
            },
          },
        ]);
      } finally {
        wait.mockRestore();
      }
    },
  );

  test("fixed-audio models get no audio field (Venice rejects any)", async () => {
    const wan22 = scriptedFetch([
      json({ model: "wan-2-2-enhanced-image-to-video", queue_id: "q6" }),
      mp4(),
    ]);
    await generateVideoWithVenice({
      ...baseParams,
      providerModel: "wan-2-2-enhanced-image-to-video",
      durationSeconds: 5,
      generateAudio: false,
      inputImageUrl: "data:image/jpeg;base64,AAAA",
      logger,
      fetchImpl: wan22.fetchImpl,
    });
    expect(wan22.calls[0]?.body?.model).toBe("wan-2-2-enhanced-image-to-video");
    expect(wan22.calls[0]?.body?.audio).toBeUndefined();
    expect(wan22.calls[0]?.body?.aspect_ratio).toBeUndefined();

    const flux = scriptedFetch([
      json({ model: "flux-3-1-text-to-video", queue_id: "q7" }),
      mp4(),
    ]);
    await generateVideoWithVenice({
      ...baseParams,
      providerModel: "flux-3-1-text-to-video",
      durationSeconds: 5,
      generateAudio: true,
      logger,
      fetchImpl: flux.fetchImpl,
    });
    expect(flux.calls[0]?.body?.audio).toBeUndefined();
    expect(flux.calls[0]?.body?.aspect_ratio).toBe("16:9");
  });

  test("private download_url: fetched without auth, then revoked", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({
        model: baseParams.providerModel,
        queue_id: "q3",
        download_url: "https://dl.venice.example/x.mp4",
      }),
      json({ status: "COMPLETED" }),
      mp4(),
      new Response(null, { status: 204 }),
    ]);
    const result = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    expect(calls[1]?.body?.delete_media_on_completion).toBe(false);
    expect(calls[2]).toMatchObject({
      url: "https://dl.venice.example/x.mp4",
      method: "GET",
    });
    expect(calls[3]).toMatchObject({
      url: "https://dl.venice.example/x.mp4",
      method: "DELETE",
    });
  });

  test.each([true, false])(
    "keeps the existing private link through a short download (recovered: %s)",
    async (recovered) => {
      const { fetchImpl, calls } = scriptedFetch([
        json({
          model: baseParams.providerModel,
          queue_id: "fixture-private-job",
          download_url: "https://dl.venice.example/clip.mp4",
        }),
        json({ status: "COMPLETED" }),
        new Response(null, { status: 200 }),
        recovered ? mp4() : new Response(null, { status: 200 }),
        new Response(null, { status: 204 }),
      ]);
      using error = spyOn(logger, "error").mockImplementation(() => undefined);
      const result = await generateVideoWithVenice({
        ...baseParams,
        logger,
        fetchImpl,
      });
      expect(result.success).toBe(recovered);
      expect(calls.filter(({ url }) => url.endsWith("/queue"))).toHaveLength(1);
      expect(calls.slice(2).map(({ method }) => method)).toEqual(
        recovered ? ["GET", "GET", "DELETE"] : ["GET", "GET"],
      );
      if (result.success) {
        expect(result.data.providerJobId).toBe("fixture-private-job");
        expect(result.data.videoBytes.byteLength).toBe(8);
      } else {
        expect(httpFailureSource(result)).toMatchObject({
          denialCode: "venice-video-download-failed",
          evidence: { providerJobId: "fixture-private-job", reason: "empty" },
        });
        expect(error).toHaveBeenCalledTimes(1);
      }
    },
  );

  test.each(["body", "request", "expired"] as const)(
    "keeps a completed Venice job after a private-link %s failure",
    async (stage) => {
      const link = "https://dl.venice.example/clip.mp4";
      const interruptedBody = new Response(
        new ReadableStream({
          start(controller) {
            controller.error(new Error("download body interrupted"));
          },
        }),
        { headers: { "content-type": "video/mp4" } },
      );
      const first =
        stage === "body" ? interruptedBody
        : stage === "request" ? new Error("download connection closed")
        : new Response(null, { status: 410 });
      const { fetchImpl, calls } = scriptedFetch([
        json({ queue_id: "fixture-private-job", download_url: link }),
        json({ status: "COMPLETED" }),
        first,
        stage === "request" ? new Error("download connection closed again") : mp4(),
        new Response(null, { status: 204 }),
      ]);
      using error = spyOn(logger, "error").mockImplementation(() => undefined);
      const result = await generateVideoWithVenice({ ...baseParams, logger, fetchImpl });
      expect(calls.filter(({ url }) => url.endsWith("/queue"))).toHaveLength(1);
      expect(calls.slice(2).map(({ method }) => method)).toEqual(
        stage === "body" ? ["GET", "GET", "DELETE"]
        : stage === "request" ? ["GET", "GET"]
        : ["GET"],
      );
      expect(calls.slice(2).every(({ url }) => url === link)).toBe(true);
      if (stage === "body") {
        expect(result).toMatchObject({
          success: true,
          data: { providerJobId: "fixture-private-job", mimeType: "video/mp4" },
        });
        expect(error).not.toHaveBeenCalled();
        return;
      }
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(httpFailureSource(result)).toMatchObject({
          denialCode: "venice-video-download-failed",
          evidence: {
            providerJobId: "fixture-private-job",
            reason: stage === "request" ? "request" : "httpStatus",
          },
        });
      }
      expect(error).toHaveBeenCalledTimes(1);
    },
  );

  test("422 reads as a content refusal, 5xx as an outage", async () => {
    const refused = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl: scriptedFetch([
        json({ error: "Your prompt was rejected" }, 422),
      ]).fetchImpl,
    });
    expect(refused.success).toBe(false);
    if (!refused.success) {
      expect(classifyImageProviderError(refused.message)).toBe(
        ImageProviderFailureKind.CONTENT_POLICY,
      );
    }

    const down = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl: scriptedFetch([
        new Response("<html>Bad Gateway</html>", { status: 502 }),
      ]).fetchImpl,
    });
    expect(down.success).toBe(false);
    if (!down.success) {
      expect(classifyImageProviderError(down.message)).toBe(
        ImageProviderFailureKind.OUTAGE,
      );
    }
  });

  test.each([
    "Your input was blocked by content moderation.",
    "Your input was blocked by safety filters.",
  ])("preserves the policy receipt when Venice reports %s", async (message) => {
    const requestId = "00000000-0000-4000-8000-000000000001";
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: baseParams.providerModel, queue_id: "q4" }),
      json(
        { error: message, credits_refunded: true, venice_request_id: requestId },
        422,
      ),
    ]);
    using error = spyOn(logger, "error").mockImplementation(() => undefined);
    const result = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(httpFailureSource(result)?.denialCode).toBe(
        "venice-video-content-policy",
      );
      expect(classifyImageProviderError(result.message)).toBe(
        ImageProviderFailureKind.CONTENT_POLICY,
      );
    }
    expect(calls).toHaveLength(2);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[Venice Video] Retrieve failed",
      expect.objectContaining({
        occurrenceEvidence: expect.objectContaining({
          providerRequestId: requestId,
          providerFailureKind: "content-policy",
          providerCreditsRefunded: true,
        }),
      }),
    );
  });

  test.each([true, false])(
    "ends polling when Venice reports a failed job with credits_refunded=%s",
    async (creditsRefunded) => {
      const { fetchImpl, calls } = scriptedFetch([
        json({ model: baseParams.providerModel, queue_id: "q-failed" }),
        json(
          { error: "Generation failed", credits_refunded: creditsRefunded },
          503,
        ),
        mp4(),
      ]);
      const result = await generateVideoWithVenice({
        ...baseParams,
        logger,
        fetchImpl,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(httpFailureSource(result)).toMatchObject({
          denialCode: "venice-video-job-failed",
          evidence: { providerCreditsRefunded: creditsRefunded },
        });
      }
      expect(calls).toHaveLength(2);
    },
  );

  test("keeps a consent response distinct from a render failure", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ queue_id: "fixture-consent-job" }),
      json({ error: "Consent required", credits_refunded: true }, 409),
    ]);
    using error = spyOn(logger, "error").mockImplementation(() => undefined);
    const result = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("wants a consent confirmation");
    }
    expect(calls).toHaveLength(2);
    expect(error).toHaveBeenCalledWith(
      "[Venice Video] Retrieve failed",
      expect.objectContaining({ providerFailureKind: "http-error" }),
    );
  });

  test("ends a completed job that supplied neither inline video nor a download URL", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: baseParams.providerModel, queue_id: "q-no-output" }),
      json({ status: "COMPLETED" }),
      mp4(),
    ]);
    const result = await generateVideoWithVenice({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    expect(calls).toHaveLength(2);
  });

  test("a job still processing at the safety bound leaves an error row with Venice's timing", async () => {
    const processing = (): Response =>
      json({
        status: "PROCESSING",
        average_execution_time: 240_000,
        execution_duration: 610_000,
      });
    const { fetchImpl } = scriptedFetch([
      json({ model: baseParams.providerModel, queue_id: "q-stuck" }),
      // 60 min of 5 s polls; a slow job is never given up on earlier.
      ...Array.from({ length: 720 }, processing),
    ]);
    const error = spyOn(logger, "error");
    try {
      const result = await generateVideoWithVenice({
        ...baseParams,
        aspectRatio: "16:9",
        resolution: "480p",
        logger,
        fetchImpl,
      });
      expect(result.success).toBe(false);
      expect(!result.success && pendingVideoJobId(result)).toBe("q-stuck");
      const row = error.mock.calls.find(
        ([message]) =>
          message ===
          "[Venice Video] Job still running at the media-job safety bound",
      );
      expect(row?.[1]).toMatchObject({
        providerJobId: "q-stuck",
        lastJobStatus: "PROCESSING",
        executionMs: 610_000,
        p80ExecutionMs: 240_000,
        pollAttempts: 720,
      });
    } finally {
      error.mockRestore();
    }
  }, 60_000);
});
