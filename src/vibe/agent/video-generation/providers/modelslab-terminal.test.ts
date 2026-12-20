import { expect, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../env";
import { generateVideoWithModelsLab } from "./modelslab";

test("stops polling when a completed ModelsLab job has no delivery link", async () => {
  const oldKey = agentEnv.MODELSLAB_DEV_API_KEY;
  agentEnv.MODELSLAB_DEV_API_KEY = "local-provider-fixture";
  const pollUrl = "https://modelslab.com/api/v7/video-fusion/fetch/123456";
  const headers = { "x-vibe-fixture-replay": "true" };
  const responses = [
    Response.json(
      { status: "processing", id: 123456, fetch_result: pollUrl },
      { headers },
    ),
    Response.json({ status: "success", output: [] }, { headers }),
  ];
  const calls: string[] = [];
  const request = async (input: RequestInfo | URL): Promise<Response> => {
    calls.push(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    return (
      responses.shift() ??
      Response.json({ error: "Unexpected request" }, { status: 400 })
    );
  };
  try {
    const result = await generateVideoWithModelsLab({
      providerModel: "kling-v2-5-turbo-t2v",
      prompt: "Neutral fixture",
      durationSeconds: 5,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      fetchImpl: Object.assign(request, { preconnect: fetch.preconnect }),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toContain("No video URL");
    }
    expect(calls).toHaveLength(2);
    expect(calls[1]).toBe(pollUrl);
  } finally {
    agentEnv.MODELSLAB_DEV_API_KEY = oldKey;
  }
});
