import { afterAll, beforeAll, expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../env";
import { isMediaFailureLogged } from "../../shared/media-tool-timing";
import { generateMusicWithModelsLab } from "./modelslab";

const params = {
  prompt: "An acoustic folk song",
  durationSeconds: 30,
  providerModel: "music_gen",
  locale: "en-US",
  logger: createEndpointLogger(false, "en-US"),
} as const;

const audioUrl = "https://example.test/track.mp3";
const originalKey = agentEnv.MODELSLAB_DEV_API_KEY;
beforeAll(() => {
  agentEnv.MODELSLAB_DEV_API_KEY = "test-modelslab-key";
});
afterAll(() => {
  agentEnv.MODELSLAB_DEV_API_KEY = originalKey;
});

it("uses the dedicated MusicGen endpoint without the rejected model selector", async () => {
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    expect(input).toBe("https://modelslab.com/api/v6/voice/music_gen");
    expect(init?.body).toBe(
      JSON.stringify({
        key: "test-modelslab-key",
        prompt: params.prompt,
        duration: 30,
      }),
    );
    return Response.json({ status: "success", id: 8, output: [audioUrl] });
  };
  const result = await generateMusicWithModelsLab({
    ...params,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
  });
  expect(result).toMatchObject({
    success: true,
    data: { audioUrl, providerJobId: "8" },
  });
});

it("keeps the adapter receipt on a refused generation", async () => {
  const reason = "Lyrics blocked";
  const handler = async (): Promise<Response> =>
    Response.json({
      status: "error",
      code: "content_moderated",
      message: reason,
    });
  const result = await generateMusicWithModelsLab({
    ...params,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
  });
  expect(!result.success && isMediaFailureLogged(result)).toBe(true);
  if (!result.success) {
    expect(result.message).toContain(reason);
  }
});
