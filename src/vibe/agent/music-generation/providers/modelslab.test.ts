import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { FIXTURE_REPLAY_HEADER } from "../../ai-stream/testing/fetch-cache";
import { agentEnv } from "../../env";
import { generateMusicWithModelsLab } from "./modelslab";

const params = {
  providerModel: "sonauto_song",
  prompt: "An acoustic folk song",
  durationSeconds: 8,
  locale: "en-US",
  logger: createEndpointLogger(false, "en-US"),
} as const;

const originalKey = agentEnv.MODELSLAB_DEV_API_KEY;
beforeAll(() => {
  agentEnv.MODELSLAB_DEV_API_KEY = "test-modelslab-key";
});
afterAll(() => {
  agentEnv.MODELSLAB_DEV_API_KEY = originalKey;
});

const fetchUrl = "https://modelslab.com/api/v7/voice/fetch/123";
const audioUrl = "https://example.test/track.mp3";
const headers = { [FIXTURE_REPLAY_HEADER]: "true" };

describe("generateMusicWithModelsLab", () => {
  it("uses the Sonauto request shape and follows processing past the old poll limit", async () => {
    const requests: string[] = [];
    const submit = spyOn(params.logger, "debug").mockImplementation(() => undefined);
    const handler = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      requests.push(String(input));
      if (requests.length === 1) {
        expect(init?.body).toBe(JSON.stringify({
          key: "test-modelslab-key",
          model_id: "sonauto_song",
          prompt: params.prompt,
        }));
        return Response.json({ status: "processing", fetch_result: fetchUrl, eta: 300, id: 123 }, { headers });
      }
      return requests.length <= 61
        ? Response.json({ status: "processing", output: [] }, { headers })
        : Response.json({ status: "success", output: [audioUrl] });
    };
    const result = await generateMusicWithModelsLab({
      ...params,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({ success: true, data: { audioUrl, providerJobId: "123" } });
    expect(requests.slice(1)).toEqual(Array(61).fill(fetchUrl));
    expect(submit).toHaveBeenCalledWith(
      "[ModelsLab Music] Processing",
      expect.objectContaining({ eta: 300 }),
    );
  });

  it.each([
    [8, 10_000],
    [30, 30_000],
  ])("sets ElevenLabs Music's length in music_length_ms (%i s), never the ignored duration", async (durationSeconds, lengthMs) => {
    // Prod 2026-12-18 job 5210967: `duration` was ignored, 180 s rendered.
    const bodies: string[] = [];
    const handler = async (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      bodies.push(String(init?.body));
      return Response.json({ status: "success", id: 5, output: [audioUrl] });
    };
    const result = await generateMusicWithModelsLab({
      ...params,
      providerModel: "music_v1",
      durationSeconds,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({ success: true, data: { audioUrl } });
    expect(JSON.parse(bodies[0] ?? "{}")).toEqual({
      key: "test-modelslab-key",
      model_id: "music_v1",
      prompt: params.prompt,
      music_length_ms: lengthMs,
    });
  });

  it.each([
    [{ status: "error", code: "content_moderated", message: "Lyrics blocked" }, 200, "contentPolicy", "Lyrics blocked"],
    [{ status: "success", output: [], nsfw_content_detected: [true] }, 200, "contentPolicy", "flagged the content"],
    [{ status: "success", output: [], future_links: [audioUrl] }, 200, "unknown", "No audio URL"],
    [{ status: "error", code: "server_error", message: "Try again later" }, 200, "unknown", "Try again later"],
    [{ message: "Bad Gateway" }, 502, "outage", "Bad Gateway"],
  ])("logs provider evidence and classifies %j", async (body, status, failureKind, reason) => {
    const error = spyOn(params.logger, "error").mockImplementation(() => undefined);
    const warn = spyOn(params.logger, "warn").mockImplementation(() => undefined);
    const handler = async (): Promise<Response> => Response.json(body, { status });
    const result = await generateMusicWithModelsLab({
      ...params,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({ success: false, failureKind });
    if (!result.success) {
      expect(result.message).toContain(reason);
    }
    expect(failureKind === "contentPolicy" ? warn : error).toHaveBeenCalledWith(
      failureKind === "contentPolicy"
        ? "[ModelsLab Music] Content rejected"
        : "[ModelsLab Music] Generation response failed",
      expect.objectContaining({ httpStatus: status, providerResponse: JSON.stringify(body) }),
    );
  });

  it.each([
    [402, { status: "error", message: "Insufficient credits. Please add more credits to continue." }],
    [200, { status: "error", code: "insufficient_balance", message: "Plan allowance exhausted." }],
  ])("marks an empty ModelsLab wallet (HTTP %i) as our account out of funds", async (status, body) => {
    const error = spyOn(params.logger, "error").mockImplementation(() => undefined);
    const handler = async (): Promise<Response> => Response.json(body, { status });
    const result = await generateMusicWithModelsLab({
      ...params,
      providerModel: "music_v1",
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    error.mockRestore();
    expect(result).toMatchObject({ success: false, failureKind: "providerBalance" });
  });
});
