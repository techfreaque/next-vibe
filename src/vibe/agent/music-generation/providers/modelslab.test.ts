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

  it("resubmits once when ModelsLab returns a transient provider-side failure on submit (prod CqwxmkBvdIUd-eqc)", async () => {
    const error = spyOn(params.logger, "error").mockImplementation(() => undefined);
    const info = spyOn(params.logger, "info").mockImplementation(() => undefined);
    let calls = 0;
    const handler = async (): Promise<Response> => {
      calls += 1;
      if (calls === 1) {
        return Response.json(
          {
            status: "failed",
            id: 5229039,
            message: "Request failed, try new API call",
          },
          { headers },
        );
      }
      return Response.json(
        { status: "success", id: 5229040, output: [audioUrl] },
        { headers },
      );
    };
    const result = await generateMusicWithModelsLab({
      ...params,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    expect(calls).toBe(2);
    expect(result).toMatchObject({
      success: true,
      data: { audioUrl, providerJobId: "5229040" },
    });
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[ModelsLab Music] Recovered after resubmitting",
      expect.objectContaining({
        providerModel: "sonauto_song",
        providerJobId: "5229040",
        outcome: "recovered-via-retry",
        attempts: [
          expect.objectContaining({
            stage: "submit",
            status: "failed",
            jobId: "5229039",
          }),
        ],
      }),
    );
    error.mockRestore();
    info.mockRestore();
  });

  it("resubmits once when a polled job fails on ModelsLab's side and logs exhausted if both fail", async () => {
    const error = spyOn(params.logger, "error").mockImplementation(() => undefined);
    const requests: string[] = [];
    const handler = async (input: RequestInfo | URL): Promise<Response> => {
      requests.push(String(input));
      if (requests.length === 1) {
        return Response.json(
          { status: "processing", fetch_result: fetchUrl, eta: 1, id: 101 },
          { headers },
        );
      }
      if (requests.length === 2) {
        return Response.json(
          {
            status: "failed",
            id: 101,
            message: "Request failed, try new API call",
          },
          { headers },
        );
      }
      return Response.json(
        {
          status: "failed",
          id: 102,
          message: "Request failed, try new API call",
        },
        { headers },
      );
    };
    const result = await generateMusicWithModelsLab({
      ...params,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    });
    expect(requests).toEqual([
      "https://modelslab.com/api/v7/voice/music-gen",
      fetchUrl,
      "https://modelslab.com/api/v7/voice/music-gen",
    ]);
    expect(result).toMatchObject({ success: false, failureKind: "unknown" });
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[ModelsLab Music] Generation response failed",
      expect.objectContaining({
        outcome: "exhausted",
        attempts: [
          expect.objectContaining({ stage: "poll", jobId: "101" }),
          expect.objectContaining({ stage: "submit", jobId: "102" }),
        ],
      }),
    );
    error.mockRestore();
  });
});
