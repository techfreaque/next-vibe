import { describe, expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../env";
import { generateVideoWithVenice } from "./providers/venice";

// A video POST whose client is gone must stop polling the provider at once.
// Prod 2026-12-14: the client closed at 27 s, the handler kept polling for
// 15+ min and the rolling-deploy drain declared the request leaked.
describe("video provider poll loop honours client disconnect", () => {
  it("returns requestAborted instead of polling to the ceiling", async () => {
    const controller = new AbortController();
    const key = "test-key";
    const env: { VENICE_AI_API_KEY?: string } = agentEnv;
    const previous = env.VENICE_AI_API_KEY;
    env.VENICE_AI_API_KEY = key;
    let calls = 0;
    const fetchImpl: typeof globalThis.fetch = Object.assign(async () => {
      calls++;
      // Client disconnects right after the job was queued.
      controller.abort();
      return Response.json({ queue_id: "q1", model: "m" });
    }, globalThis.fetch);
    const started = performance.now();
    try {
      const result = await generateVideoWithVenice({
        providerModel: "m-text-to-video",
        prompt: "p",
        durationSeconds: 5,
        logger: createEndpointLogger(false, "en-US"),
        locale: "en-US",
        fetchImpl,
        signal: controller.signal,
      });
      expect(result.success).toBe(false);
      expect(calls).toBe(1);
      expect(performance.now() - started).toBeLessThan(1000);
    } finally {
      env.VENICE_AI_API_KEY = previous;
    }
  });
});
