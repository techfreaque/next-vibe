import { afterEach, beforeEach, describe, expect, it, spyOn, test } from "bun:test";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../../env";
import { aimlapiGuard } from "../../shared/aimlapi-guard";
import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import { ApiProvider } from "../../../models/models";
import type { MediaProviderAttempt } from "../../shared/media-tool-timing";
import { ContentLevel } from "../../../skills/enum";
import {
  VideoGenModelId,
  videoClipCredits,
  videoGenModelDefinitions,
  videoGenModelOptions,
} from "../models";
import {
  aimlapiFrameMediaType,
  aimlapiFrameUrl,
  aimlapiVideoMediaFields,
  aimlapiVideoResolution,
  generateVideoWithAimlapi,
} from "./aimlapi";

interface RecordedCall {
  url: string;
  method: string;
  body: Record<string, string | number | boolean> | undefined;
}

/** Scripted fetch: each call takes the next response, every call is recorded. */
function scriptedFetch(responses: Response[]): {
  fetchImpl: typeof globalThis.fetch;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  const queue = [...responses];
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const body: Record<string, string | number | boolean> | undefined =
      typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    calls.push({ url: String(input), method: init?.method ?? "GET", body });
    return queue.shift() ?? new Response("{}", { status: 500 });
  };
  return {
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    calls,
  };
}

const json = (body: object, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      // Collapse pollDelay to 10ms (same marker a fixture replay carries).
      "x-vibe-fixture-replay": "true",
    },
  });

const logger = createEndpointLogger(false, "en-GLOBAL");

const safetyIdentifier = "a".repeat(64);
const baseParams: {
  providerModel: string;
  prompt: string;
  durationSeconds: number;
  safetyIdentifier: string;
  resolution: string;
  locale: CountryLanguage;
} = {
  providerModel: "aimlapi/seedance-2.5-flash-uncensored",
  prompt: "a red ball bouncing once",
  durationSeconds: 5,
  safetyIdentifier,
  resolution: "480p",
  locale: "en-GLOBAL",
};

describe("generateVideoWithAimlapi", () => {
  let originalKey: typeof agentEnv.AIMLAPI_API_KEY;
  beforeEach(() => {
    aimlapiGuard.resetForTests();
    originalKey = agentEnv.AIMLAPI_API_KEY;
    agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  });
  afterEach(() => {
    agentEnv.AIMLAPI_API_KEY = originalKey;
  });

  test.each([
    ["google/veo-3.1-t2v", undefined, "google/veo-3.1-i2v"],
    [
      "google/veo-3.1-t2v-fast",
      "https://example.test/end.png",
      "google/veo-3.1-first-last-image-to-video-fast",
    ],
  ])("routes %s frame requests to the matching model", async (model, end, expectedModel) => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ id: "gen-veo", status: "queued" }),
      json({ status: "completed", video: { url: "https://example.test/clip.mp4" } }),
    ]);
    const start = "https://example.test/start.png";
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      providerModel: model,
      durationSeconds: 4,
      resolution: "720P",
      frameReferences: end
        ? [{ role: "first", url: start }, { role: "last", url: end }]
        : [{ role: "reference", url: start }],
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    expect(calls[0]?.body).toMatchObject({
      model: expectedModel,
      image_url: start,
      resolution: "720p",
    });
    expect(calls[0]?.body?.last_image_url).toBe(end);
  });

  test("rejects a lone final frame or unsupported frame resolution before submitting", async () => {
    const { fetchImpl, calls } = scriptedFetch([]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      providerModel: "google/veo-3.1-t2v-fast",
      frameReferences: [{ role: "last", url: "https://example.test/end.png" }],
      logger,
      fetchImpl,
    });
    expect(result).toMatchObject({ success: false, errorType: ErrorResponseTypes.BAD_REQUEST });
    const unsupported = await generateVideoWithAimlapi({
      ...baseParams,
      providerModel: "google/veo-3.1-t2v",
      resolution: "4K",
      frameReferences: [{ role: "first", url: "https://example.test/start.png" }],
      logger,
      fetchImpl,
    });
    expect(unsupported).toMatchObject({ success: false, errorType: ErrorResponseTypes.BAD_REQUEST });
    expect(calls).toHaveLength(0);
  });

  test("submits audio off, polls queued/generating, returns url + real cost", async () => {
    const completion = json({
      id: "gen-1",
      status: "completed",
      video: { url: "https://cdn.aimlapi.com/clip.mp4" },
      meta: { usage: { credits_used: 840001, usd_spent: 0.4200005 } },
    });
    completion.headers.set("x-request-id", "fixture-final-poll");
    const { fetchImpl, calls } = scriptedFetch([
      json({ id: "gen-1", status: "queued" }),
      json({ id: "gen-1", status: "queued" }),
      // Busy mid-job: keep polling, the job runs on upstream.
      json({ message: "Service Unavailable" }, 503),
      json({ id: "gen-1", status: "generating" }),
      completion,
    ]);
    const acceptedJobs: string[] = [];
    let acceptedTiming: MediaProviderAttempt["jobTiming"];
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      onProviderJobId: (id, timing) => {
        acceptedJobs.push(id);
        acceptedTiming = timing;
      },
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data).toEqual({
      videoUrl: "https://cdn.aimlapi.com/clip.mp4",
      upstreamCostUsd: 0.4200005,
      providerJobId: "gen-1",
      jobTiming: {
        submitMs: expect.any(Number),
        pollDelayMs: expect.any(Number),
        pollRequestMs: expect.any(Number),
        pollCount: 4,
        failedPollCount: 1,
        lastPollRequestId: "fixture-final-poll",
        initialEtaSeconds: null,
        providerGenerationTime: null,
      },
    });
    expect(acceptedJobs).toEqual(["gen-1"]);
    expect(acceptedTiming).toBe(result.data.jobTiming);
    expect(calls[0]).toEqual({
      url: "https://api.aimlapi.com/v2/video/generations",
      method: "POST",
      body: {
        model: "aimlapi/seedance-2.5-flash-uncensored",
        prompt: "a red ball bouncing once",
        duration: 5,
        safety_identifier: safetyIdentifier,
        generate_audio: false,
        resolution: "480p",
      },
    });
    expect(calls[1]?.url).toBe(
      "https://api.aimlapi.com/v2/video/generations?generation_id=gen-1",
    );
    expect(calls).toHaveLength(5);
  });

  test("accepts the array form of the video field", async () => {
    const { fetchImpl } = scriptedFetch([
      json({ id: "gen-2", status: "queued" }),
      json({
        id: "gen-2",
        status: "completed",
        video: [{ url: "https://cdn.aimlapi.com/a.mp4" }],
        meta: null,
      }),
    ]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success && result.data.videoUrl).toBe(
      "https://cdn.aimlapi.com/a.mp4",
    );
    expect(result.success && result.data.upstreamCostUsd).toBeUndefined();
  });

  test("the BytePlus copyright output filter is a refusal, not an outage", async () => {
    // Verbatim from the paid trial (vid_M3, 2026-12-06), not charged.
    const { fetchImpl } = scriptedFetch([
      json({ id: "NzejEel9j18zIk8SupDV9", status: "queued" }),
      json({
        id: "NzejEel9j18zIk8SupDV9",
        status: "error",
        error: {
          name: "ProviderError",
          message:
            "The request failed because the output video may be related to copyright restrictions. Request id: 02179656512588700000000000000000000ffffc0a89bba1c35df",
        },
      }),
    ]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType?.errorKey).toBe(
      ErrorResponseTypes.BAD_REQUEST.errorKey,
    );
    expect(classifyImageProviderError(result.message)).toBe(
      ImageProviderFailureKind.CONTENT_POLICY,
    );
  });

  test("reports Veo's Responsible AI decision as an input refusal", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ id: "fixture-veo-job", status: "queued" }),
      json({
        status: "error",
        error: {
          message: "Veo could not generate videos because the input image violates Google's Responsible AI practices",
        },
      }),
    ]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      providerModel: "google/veo-3.1-t2v-fast",
      resolution: "720p",
      frameReferences: [{ url: "https://example.test/frame.png" }],
      logger,
      fetchImpl,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
      message: expect.stringContaining("content policy rejection"),
    });
    expect(calls.map((call) => call.method)).toEqual(["POST", "GET"]);
  });

  test.each([
    ["google/veo-3.1-t2v-fast", "The prompt could not be submitted", false, true],
    ["google/veo-3.1-t2v-fast", "The prompt couldn't be submitted", true, true],
    [baseParams.providerModel, "The prompt could not be submitted", false, false],
  ])(
    "scopes the generic prompt rejection to %s (%s)",
    async (providerModel, message, withFrame, policyRefusal) => {
      const { fetchImpl, calls } = scriptedFetch([
        json({ id: "fixture-video-job", status: "queued" }),
        json({ status: "error", error: { message } }),
      ]);
      const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const result = await generateVideoWithAimlapi({
        ...baseParams,
        providerModel,
        ...(withFrame && {
          resolution: "720p",
          frameReferences: [{ url: "https://example.test/frame.png" }],
        }),
        logger,
        fetchImpl,
      });
      // A policy verdict is the user's refusal, a job failure stays a warning
      // (prod 2026-12-18 s8uj_Cb9Lx5J3HCm).
      const refusalLogged = info.mock.calls.some(
        ([event]) => event === OperationalOutcome.AIMLAPI_VIDEO_POLICY_REFUSED,
      );
      const jobEndWarned = warn.mock.calls.some(
        ([event]) => event === "[AIMLAPI Video] Job ended without a video",
      );
      warn.mockRestore();
      info.mockRestore();
      expect(refusalLogged).toBe(policyRefusal);
      expect(jobEndWarned).toBe(!policyRefusal);
      expect(result).toMatchObject({
        success: false,
        errorType: policyRefusal
          ? ErrorResponseTypes.BAD_REQUEST
          : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
      if (policyRefusal && !result.success) {
        expect(classifyImageProviderError(result.message)).toBe(
          ImageProviderFailureKind.CONTENT_POLICY,
        );
      }
      expect(calls.map((call) => call.method)).toEqual(["POST", "GET"]);
    },
  );

  test("a rejected submit carries the provider's reason and status", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ message: ["duration must not be greater than 30"] }, 400),
    ]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      durationSeconds: 31,
      logger,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    expect(!result.success && result.message).toContain(
      "duration must not be greater than 30 (HTTP 400)",
    );
    expect(calls).toHaveLength(1);
  });

  test("names the env key when AIMLAPI_API_KEY is missing", async () => {
    agentEnv.AIMLAPI_API_KEY = undefined;
    const { fetchImpl, calls } = scriptedFetch([]);
    const result = await generateVideoWithAimlapi({
      ...baseParams,
      logger,
      fetchImpl,
    });
    expect(!result.success && result.message).toContain("AIMLAPI_API_KEY");
    expect(calls).toHaveLength(0);
  });
});

describe("AI/ML API uncensored video catalogue", () => {
  const route = (
    id: VideoGenModelId,
  ): (typeof videoGenModelOptions)[number] => {
    const found = videoGenModelOptions.find(
      (option) =>
        option.id === id && option.apiProvider === ApiProvider.AIMLAPI,
    );
    if (!found) {
      expect.unreachable(`missing AI/ML API route for ${id}`);
    }
    return found;
  };

  test("hand-kept per-second prices match the trial's real charges (2026-12-06)", () => {
    const full = route(VideoGenModelId.SEEDANCE_2_5_UNCENSORED);
    // 5 s clip: $0.5695 at 480p, $1.225 at 720p; Flash 480p $0.42.
    expect(full.pricingByResolution).toEqual({ "480p": 11.39, "720p": 24.5 });
    expect(full.creditCostPerSecond).toBe(11.39);
    const flash = route(VideoGenModelId.SEEDANCE_2_5_FLASH_UNCENSORED);
    expect(flash.pricingByResolution).toEqual({ "480p": 8.4 });
    expect(flash.supportedResolutions).toEqual(["480p"]);
    // Listed charge = real charge x markup, same as the reported-cost path.
    expect(videoClipCredits(full, 5, "480p")).toBeGreaterThan(56.95);
    expect(videoClipCredits(flash, 5, undefined)).toBeGreaterThan(42);
  });

  test("both models sit behind the 18+ uncensored consent", () => {
    for (const id of [
      VideoGenModelId.SEEDANCE_2_5_UNCENSORED,
      VideoGenModelId.SEEDANCE_2_5_FLASH_UNCENSORED,
    ]) {
      expect(videoGenModelDefinitions[id].content).toBe(
        ContentLevel.UNCENSORED,
      );
      expect(route(id).generateAudio).toBe(false);
    }
  });
});

describe("Google video on AI/ML API", () => {
  test("Veo and Omni resolve to AI/ML API first, at Google's list rate", () => {
    const primary = (
      id: VideoGenModelId,
    ): (typeof videoGenModelOptions)[number] | undefined =>
      videoGenModelOptions.find((option) => option.id === id);
    const expected: ReadonlyArray<readonly [VideoGenModelId, string, number]> =
      [
        [VideoGenModelId.VEO_3_1, "google/veo-3.1-t2v", 40],
        [VideoGenModelId.VEO_3_1_FAST, "google/veo-3.1-t2v-fast", 10],
        [VideoGenModelId.VEO_3_1_LITE, "google/veo-3.1-lite-generate-001", 5],
        [
          VideoGenModelId.GEMINI_OMNI_1_2_FLASH,
          "google/gemini-omni-1.2-flash",
          7.0831,
        ],
      ];
    for (const [id, providerModel, perSecond] of expected) {
      const route = primary(id);
      expect(route?.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect(route?.providerModel).toBe(providerModel);
      expect(route?.creditCostPerSecond).toBe(perSecond);
      // The default this route sends (supportedResolutions[0]) is its 720p price.
      expect(route?.supportedResolutions?.[0]).toBe("720p");
      expect(route?.pricingByResolution?.["720p"]).toBe(perSecond);
    }
  });

  test("Veo: uppercase resolution, first/last frames, a reference animates as the first frame", () => {
    expect(aimlapiVideoResolution("google/veo-3.1-t2v", "720p")).toBe("720P");
    expect(aimlapiVideoResolution("google/gemini-omni-1.2-flash", "4K")).toBe(
      "4k",
    );
    expect(
      aimlapiVideoResolution("aimlapi/seedance-2.5-uncensored", "480p"),
    ).toBe("480p");
    expect(
      aimlapiVideoMediaFields("google/veo-3.1-t2v-fast", "9:16", [
        { role: "first", url: "data:image/png;base64,AA" },
        { role: "last", url: "https://example.test/end.png" },
      ]),
    ).toEqual({
      aspect_ratio: "9:16",
      image_url: "data:image/png;base64,AA",
      last_image_url: "https://example.test/end.png",
    });
    expect(
      aimlapiVideoMediaFields("google/veo-3.1-t2v", undefined, [
        { url: "https://example.test/ref.png" },
      ]),
    ).toEqual({ image_url: "https://example.test/ref.png" });
    expect(
      aimlapiVideoMediaFields("google/gemini-omni-1.2-flash", "16:9", [
        { role: "reference", url: "https://example.test/ref.png" },
      ]),
    ).toEqual({
      aspect_ratio: "16:9",
      image_urls: ["https://example.test/ref.png"],
    });
    expect(
      aimlapiVideoMediaFields(
        "aimlapi/seedance-2.5-uncensored",
        "16:9",
        undefined,
      ),
    ).toEqual({});
  });

  it("Seedance 2.5 Uncensored animates the start image, labelled or not", () => {
    const start = "data:image/png;base64,AA";
    for (const frame of [
      { role: "first" as const, url: start },
      { url: start },
    ]) {
      expect(
        aimlapiVideoMediaFields("aimlapi/seedance-2.5-uncensored", "16:9", [
          frame,
        ]),
      ).toEqual({ image_url: start });
    }
    expect(
      aimlapiVideoMediaFields("aimlapi/seedance-2.5-flash-uncensored", "16:9", [
        { role: "first", url: start },
      ]),
    ).toEqual({});
  });
});

describe("AI/ML API video frame formats (prod Mjg2vnyd0gQvZ43D)", () => {
  it("re-encodes an inline WebP frame as PNG and leaves JPEG/PNG and remote URLs alone", async () => {
    const { default: sharp } = await import("sharp");
    const webp = await sharp({
      create: { width: 4, height: 4, channels: 3, background: "#336699" },
    })
      .webp()
      .toBuffer();
    const converted = await aimlapiFrameUrl(
      `data:image/webp;base64,${webp.toString("base64")}`,
    );
    expect(converted.startsWith("data:image/png;base64,")).toBe(true);
    const png = Buffer.from(converted.split(",")[1] ?? "", "base64");
    expect((await sharp(png).metadata()).format).toBe("png");

    const jpeg = "data:image/jpeg;base64,/9j/AA==";
    expect(await aimlapiFrameUrl(jpeg)).toBe(jpeg);
    expect(await aimlapiFrameUrl("https://example.com/a.webp")).toBe(
      "https://example.com/a.webp",
    );
  });

  it("names a frame's media type without its URL", () => {
    expect(aimlapiFrameMediaType("data:image/webp;base64,AAAA")).toBe(
      "image/webp",
    );
    expect(aimlapiFrameMediaType("https://example.com/x/photo.HEIC")).toBe(
      "url:.heic",
    );
    expect(aimlapiFrameMediaType("https://example.com/page")).toBe("url");
  });

  it("caches a 403 end-user block on video and short-circuits follow-up calls", async () => {
    const until = new Date(Date.now() + 60 * 60_000).toISOString();
    const userHash = "d".repeat(64);
    const { fetchImpl, calls } = scriptedFetch([
      json(
        {
          error: {
            message: `Usage policy restriction: requests for this end user (the "user"/"safety_identifier" you sent) are blocked until ${until} after usage policy violations reported by the provider.`,
          },
        },
        403,
      ),
    ]);
    const originalKey = agentEnv.AIMLAPI_API_KEY;
    agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
    try {
      const first = await generateVideoWithAimlapi({
        ...baseParams,
        providerModel: "google/veo-3.1-t2v",
        safetyIdentifier: userHash,
        logger,
        fetchImpl,
      });
      expect(first.success).toBe(false);
      expect(calls).toHaveLength(1);

      // Second call short-circuits before calling fetchImpl.
      const second = await generateVideoWithAimlapi({
        ...baseParams,
        providerModel: "google/veo-3.1-t2v",
        safetyIdentifier: userHash,
        logger,
        fetchImpl,
      });
      expect(second.success).toBe(false);
      expect(calls).toHaveLength(1);
    } finally {
      agentEnv.AIMLAPI_API_KEY = originalKey;
    }
  });
});
