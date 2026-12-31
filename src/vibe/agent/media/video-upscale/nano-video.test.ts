import { describe, expect, it } from "bun:test";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";

import { FIXTURE_REPLAY_HEADER } from "../../ai-stream/testing/fetch-cache";
import { upscaleWithNano } from "./nano-video";
import { VIDEO_UPSCALE_ROUTE } from "./pricing";

const logger = createEndpointLogger(false, "en-GLOBAL");

function json(body: JsonValue, status = 200): Response {
  return Response.json(body, { status, headers: { [FIXTURE_REPLAY_HEADER]: "true" } });
}

function replay(...responses: Response[]) {
  const calls: { method: string | undefined; url: string; endUserId: string | null; body: JsonValue }[] = [];
  const handler = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    calls.push({
      method: init?.method,
      endUserId: new Headers(init?.headers).get("x-end-user-id"),
      url: input instanceof Request ? input.url : String(input),
      body: typeof init?.body === "string" ? parseJsonData(init.body) : null,
    });
    return responses.shift() ?? new Response(null, { status: 404 });
  };
  return {
    calls,
    run: () => upscaleWithNano({
      apiKey: "fixture",
      endUserId: "hashed-user",
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      resolution: "720p",
      source: "data:video/mp4;base64,AAAA",
      signal: undefined,
      logger,
    }),
  };
}

describe("NanoGPT video upscale", () => {
  it("submits once, polls the same job, and takes the delivered bytes and final cost", async () => {
    const file = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
    const fixture = replay(
      json({ status: "pending", runId: "vid_test", cost: 0.1 }, 202),
      json({ data: { status: "IN_QUEUE" } }),
      json({ data: { status: "COMPLETED", cost: 0.08, output: { video: { url: "https://1.1.1.1/video.mp4" } } } }),
      new Response(file, { headers: { "content-type": "video/mp4" } }),
    );

    expect(await fixture.run()).toEqual({ jobId: "vid_test", costUsd: 0.08, bytes: Buffer.from(file) });
    expect(fixture.calls.filter((call) => call.method === "POST")).toHaveLength(1);
    expect(fixture.calls[0]?.endUserId).toBe("hashed-user");
    expect(fixture.calls[0]?.body).toEqual({ model: VIDEO_UPSCALE_ROUTE.providerModel, resolution: "720p", videoDataUrl: "data:video/mp4;base64,AAAA" });
    expect(fixture.calls.slice(1, 3).map((call) => new URL(call.url).searchParams.get("requestId"))).toEqual(["vid_test", "vid_test"]);
  });

  it("opens NanoGPT's own link, which has no host, and keeps the cost of the submit answer", async () => {
    const file = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]);
    const link = "/api/generate-video/content?runId=vid_test&variant=video-0&sig=v2.test";
    const fixture = replay(
      json({ status: "pending", runId: "vid_test", cost: 0.1 }, 202),
      json({ data: { status: "COMPLETED", request_id: "vid_test", video_url: link, output: { video: { url: link } } } }),
      new Response(file, { headers: { "content-type": "video/mp4" } }),
    );

    expect(await fixture.run()).toEqual({ jobId: "vid_test", costUsd: 0.1, bytes: Buffer.from(file) });
    expect(fixture.calls.at(-1)?.url).toBe(`https://api.nano-gpt.com${link}`);
  });

  it("returns no result for a failed job even if it includes a video URL", async () => {
    const fixture = replay(
      json({ status: "queued", id: "vid_test" }, 202),
      json({ data: { status: "FAILED", video_url: "https://1.1.1.1/video.mp4" } }),
    );
    expect(await fixture.run()).toBeNull();
    expect(fixture.calls).toHaveLength(2);
  });
});
