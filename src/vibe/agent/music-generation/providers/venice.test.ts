/**
 * Venice music route (Lyria 3 Pro): request shape, the inline MP3 result
 * with its rendered length, failures a user can act on, and billing at the
 * listed per-song price (Venice reports no cost per job).
 */

import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  classifyImageProviderError,
  ImageProviderFailureKind,
} from "../../image-generation/provider-error";
import { agentEnv } from "../../env";
import {
  ApiProvider,
  calculateCreditCost,
  getProviderFundingFactor,
  getProviderMarkupFactor,
} from "../../models/models";
import {
  chargeMediaGeneration,
  resolveMediaUpstreamCost,
} from "../../shared/media-generation";
import { CREDIT_VALUE_USD } from "@/products/constants";
import { scopedTranslation } from "../i18n";
import { getMusicGenModelById, MusicGenModelId } from "../models";
import { musicProviderFailure } from "../provider-failure";
import { generateMusicWithVenice } from "./venice";

interface RecordedCall {
  url: string;
  body: Record<string, string | number | boolean> | undefined;
  authorization: string | null;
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
    calls.push({
      url: String(input),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
      authorization: new Headers(init?.headers).get("authorization"),
    });
    return queue.shift() ?? new Response("{}", { status: 500 });
  };
  const fetchImpl = Object.assign(handler, { preconnect: fetch.preconnect });
  return { fetchImpl, calls };
}

const REPLAY = { "x-vibe-fixture-replay": "true" } as const;

const json = (body: object, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    // Collapse pollDelay to 10ms (same marker a fixture replay carries).
    headers: { "content-type": "application/json", ...REPLAY },
  });

/** MPEG-1 Layer III, 128 kbps, 44.1 kHz mono frames: 1152 samples each. */
function mp3(frames: number): Uint8Array<ArrayBuffer> {
  const frameBytes = 417;
  const out = new Uint8Array(frames * frameBytes).fill(0x55);
  for (let i = 0; i < frames; i++) {
    out.set([0xff, 0xfb, 0x90, 0xc0], i * frameBytes);
  }
  return out;
}

const audio = (bytes: Uint8Array<ArrayBuffer>): Response =>
  new Response(bytes, {
    status: 200,
    headers: { "content-type": "audio/mpeg", ...REPLAY },
  });

const logger = createEndpointLogger(false, "en-GLOBAL");
const params = {
  providerModel: "lyria-3-pro",
  prompt: "an upbeat synthwave song about night drives",
  durationSeconds: 30,
  locale: "en-GLOBAL",
  logger,
} as const;

const originalKey = agentEnv.VENICE_AI_DEV_API_KEY;
beforeAll(() => {
  agentEnv.VENICE_AI_DEV_API_KEY = "test-venice-key";
});
afterAll(() => {
  agentEnv.VENICE_AI_DEV_API_KEY = originalKey;
});

describe("generateMusicWithVenice", () => {
  test("queues without duration_seconds (Venice 400s it for lyria-3-pro), polls, returns the MP3 inline with its rendered length", async () => {
    const track = mp3(1000); // 1000 x 1152 / 44100 = 26.1 s
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: "lyria-3-pro", queue_id: "q-1", status: "QUEUED" }),
      json({
        status: "PROCESSING",
        average_execution_time: 60000,
        execution_duration: 3000,
      }),
      audio(track),
    ]);
    const jobIds: string[] = [];
    const result = await generateMusicWithVenice({
      ...params,
      fetchImpl,
      onProviderJobId: (id) => jobIds.push(id),
    });

    expect(calls.map((call) => call.url)).toEqual([
      "https://api.venice.ai/api/v1/audio/queue",
      "https://api.venice.ai/api/v1/audio/retrieve",
      "https://api.venice.ai/api/v1/audio/retrieve",
    ]);
    expect(calls[0]?.body).toEqual({
      model: "lyria-3-pro",
      prompt: params.prompt,
    });
    expect(calls[0]?.authorization).toBe("Bearer test-venice-key");
    expect(calls[1]?.body).toEqual({
      model: "lyria-3-pro",
      queue_id: "q-1",
      delete_media_on_completion: true,
    });
    expect(jobIds).toEqual(["q-1"]);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.providerJobId).toBe("q-1");
      expect(result.data.durationSeconds).toBe(26);
      expect(result.data.audioUrl.startsWith("data:audio/mpeg;base64,")).toBe(
        true,
      );
      const decoded = Buffer.from(
        result.data.audioUrl.slice("data:audio/mpeg;base64,".length),
        "base64",
      );
      expect(decoded.length).toBe(track.length);
    }
  });

  test("sends duration_seconds for Venice music models that take one", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ model: "stable-audio-25", queue_id: "q-2", status: "QUEUED" }),
      audio(mp3(10)),
    ]);
    await generateMusicWithVenice({
      ...params,
      providerModel: "stable-audio-25",
      fetchImpl,
    });
    expect(calls[0]?.body).toMatchObject({ duration_seconds: 30 });
  });

  test("a validation error keeps Venice's reason and status", async () => {
    const { fetchImpl } = scriptedFetch([
      json(
        {
          error: "Invalid request parameters",
          issues: [{ message: "This model does not support duration_seconds" }],
        },
        400,
      ),
    ]);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await generateMusicWithVenice({ ...params, fetchImpl });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.message).toContain(
          "Invalid request parameters: This model does not support duration_seconds (HTTP 400)",
        );
      }
      expect(error).toHaveBeenCalledWith(
        "[Venice Music] Queue failed",
        expect.objectContaining({ providerModel: "lyria-3-pro", status: 400 }),
      );
    } finally {
      error.mockRestore();
    }
  });

  test("422 reads as a content refusal, 503 as an outage, in the user's message", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const refused = await generateMusicWithVenice({
        ...params,
        fetchImpl: scriptedFetch([
          json({ model: "lyria-3-pro", queue_id: "q-3", status: "QUEUED" }),
          json({ error: "Prompt blocked", retryable: false }, 422),
        ]).fetchImpl,
      });
      const outage = await generateMusicWithVenice({
        ...params,
        fetchImpl: scriptedFetch([
          json({ error: "The model is at capacity" }, 503),
        ]).fetchImpl,
      });
      expect(refused.success || outage.success).toBe(false);
      if (!refused.success && !outage.success) {
        expect(classifyImageProviderError(refused.message)).toBe(
          ImageProviderFailureKind.CONTENT_POLICY,
        );
        expect(classifyImageProviderError(outage.message)).toBe(
          ImageProviderFailureKind.OUTAGE,
        );
        // The repository turns a non-refusal into an ERROR log, not billed.
        const { t } = scopedTranslation.scopedT("en-GLOBAL");
        musicProviderFailure(
          { message: outage.message, errorKey: outage.errorType.errorKey },
          t,
          logger,
          {
            model: MusicGenModelId.LYRIA_3_PRO_PREVIEW,
            apiProvider: ApiProvider.VENICE_AI,
            providerModel: "lyria-3-pro",
          },
          "",
        );
        expect(error).toHaveBeenCalledWith(
          "[MusicGen] Provider failed - not billed",
          expect.objectContaining({
            apiProvider: ApiProvider.VENICE_AI,
            failureKind: ImageProviderFailureKind.OUTAGE,
          }),
        );
      }
    } finally {
      error.mockRestore();
    }
  });

  test("an empty retrieve body is no track", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await generateMusicWithVenice({
        ...params,
        fetchImpl: scriptedFetch([
          json({ model: "lyria-3-pro", queue_id: "q-4", status: "QUEUED" }),
          audio(new Uint8Array(0)),
        ]).fetchImpl,
      });
      expect(result.success).toBe(false);
      expect(error).toHaveBeenCalledWith(
        "[Venice Music] Retrieve returned an empty file",
        expect.objectContaining({ queueId: "q-4" }),
      );
    } finally {
      error.mockRestore();
    }
  });
});

describe("Lyria 3 Pro Preview on Venice: billing", () => {
  test("the Venice route serves the model at $0.10 per song x markup", () => {
    const option = getMusicGenModelById(MusicGenModelId.LYRIA_3_PRO_PREVIEW);
    expect(option?.apiProvider).toBe(ApiProvider.VENICE_AI);
    expect(option?.providerModel).toBe("lyria-3-pro");
    expect(option?.creditCostPerClip).toBe(0.1 / CREDIT_VALUE_USD);
    if (!option) {
      return;
    }
    const listed = calculateCreditCost(option, 0, 0);
    expect(listed).toBeGreaterThanOrEqual(
      10 *
        getProviderMarkupFactor(ApiProvider.VENICE_AI) *
        getProviderFundingFactor(ApiProvider.VENICE_AI) -
        0.1,
    );
    // No upstream cost reported: the listed price is billed, no warning.
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    try {
      expect(
        chargeMediaGeneration({
          apiProvider: ApiProvider.VENICE_AI,
          upstreamCostUsd: undefined,
          listedCredits: listed,
          reportsUpstreamCost: false,
          model: option.id,
          logTag: "MusicGen",
          logger,
        }),
      ).toBe(listed);
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
    // The ledger records Venice's real price as the provider cost estimate.
    const cost = resolveMediaUpstreamCost(
      listed,
      ApiProvider.VENICE_AI,
      undefined,
    );
    expect(cost?.billingBasis).toBe("token_price");
    expect(cost?.fallbackCostUsd).toBeCloseTo(0.1, 2);
  });
});
