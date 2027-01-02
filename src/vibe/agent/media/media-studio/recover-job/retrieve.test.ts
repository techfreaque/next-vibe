import { describe, expect, test } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { SoundEffectModelId } from "../../sound-effects/models";
import { VideoGenModelId } from "../../video-generation/models";
import { mediaJobRoutes } from "./repository";
import { releaseMediaJob, retrieveMediaJob } from "./retrieve";

interface RecordedCall {
  url: string;
  method: string;
  body: Record<string, string | number | boolean> | undefined;
}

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
    headers: { "content-type": "application/json" },
  });
const file = (mime: string, bytes = 4): Response =>
  new Response(new Uint8Array(bytes).fill(7), {
    status: 200,
    headers: { "content-type": mime },
  });

const venice = {
  apiProvider: ApiProvider.VENICE_AI,
  providerModel: "wan-3-0-uncensored",
};

describe("retrieveMediaJob", () => {
  test("Venice video: a file body is the finished job, kept until stored", async () => {
    const { fetchImpl, calls } = scriptedFetch([file("video/mp4", 9)]);
    const result = await retrieveMediaJob({
      kind: "video",
      route: venice,
      providerJobId: "q-1",
      fetchImpl,
    });
    expect(result?.state).toBe("ready");
    if (result?.state === "ready") {
      expect(result.bytes.length).toBe(9);
      expect(result.mimeType).toBe("video/mp4");
    }
    expect(calls[0]?.url).toBe("https://api.venice.ai/api/v1/video/retrieve");
    expect(calls[0]?.body).toEqual({
      model: "wan-3-0-uncensored",
      queue_id: "q-1",
      delete_media_on_completion: false,
    });
  });

  test("Venice: JSON status is still running, an invalid id is failed", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ status: "PROCESSING" }),
      json({ error: "Request ID is invalid." }, 400),
    ]);
    const route = {
      apiProvider: ApiProvider.VENICE_AI,
      providerModel: "elevenlabs-sound-effects-v2",
    };
    const running = await retrieveMediaJob({
      kind: "sound",
      route,
      providerJobId: "q-2",
      fetchImpl,
    });
    expect(running).toEqual({ state: "running", detail: "PROCESSING" });
    expect(calls[0]?.url).toBe("https://api.venice.ai/api/v1/audio/retrieve");
    const invalid = await retrieveMediaJob({
      kind: "sound",
      route,
      providerJobId: "q-2",
      fetchImpl,
    });
    expect(invalid).toEqual({
      state: "failed",
      detail: "HTTP 400: Request ID is invalid.",
    });
  });

  test("Venice distinguishes terminal video JSON from an active job", async () => {
    const { fetchImpl } = scriptedFetch([
      json({ status: "PROCESSING" }),
      json({ status: "COMPLETED" }),
      json({ credits_refunded: false, error: "Generation failed" }),
    ]);
    const retrieve = () =>
      retrieveMediaJob({
        kind: "video",
        route: venice,
        providerJobId: "fixture-job",
        fetchImpl,
      });
    expect(await retrieve()).toEqual({ state: "running", detail: "PROCESSING" });
    expect(await retrieve()).toEqual({
      state: "failed",
      detail: "completed without a retrievable video",
      terminal: true,
    });
    expect(await retrieve()).toEqual({
      state: "failed",
      detail: "HTTP 200: Generation failed",
      terminal: true,
    });
  });

  test("Venice only treats an explicit expired or deleted video receipt as terminal", async () => {
    const { fetchImpl } = scriptedFetch([
      json({ error: "Media expired or deleted" }, 404),
      json({ error: "Inference not found" }, 404),
      json({ error: "Media expired or deleted" }, 503),
    ]);
    const retrieve = () =>
      retrieveMediaJob({
        kind: "video",
        route: venice,
        providerJobId: "fixture-expiry-job",
        fetchImpl,
      });

    expect(await retrieve()).toEqual({
      state: "failed",
      detail: "HTTP 404: Media expired or deleted",
      terminal: true,
    });
    expect(await retrieve()).toEqual({
      state: "failed",
      detail: "HTTP 404: Inference not found",
    });
    expect(await retrieve()).toEqual({
      state: "failed",
      detail: "HTTP 503: Media expired or deleted",
    });
  });

  test("Venice: a content refusal on retrieve ends the job at once", async () => {
    const refusal = "The provider rejected this request due to its policies.";
    const { fetchImpl } = scriptedFetch([
      json({ error: refusal }, 422),
      json({ error: refusal }, 422),
    ]);
    for (const kind of ["video", "music"] as const) {
      expect(
        await retrieveMediaJob({
          kind,
          route: venice,
          providerJobId: "fixture-refused-job",
          fetchImpl,
        }),
      ).toEqual({
        state: "failed",
        detail: `HTTP 422: ${refusal}`,
        terminal: true,
      });
    }
  });

  test("AI/ML keeps processing jobs active and retrieves completed video arrays", async () => {
    const videoUrl = "https://example.test/fixture.mp4";
    const { fetchImpl, calls } = scriptedFetch([
      json({ status: "processing" }),
      json({ status: "completed", video: [{ url: videoUrl }] }),
      file("video/mp4"),
    ]);
    const retrieve = () =>
      retrieveMediaJob({
        kind: "video",
        route: { apiProvider: ApiProvider.AIMLAPI, providerModel: "video-fixture" },
        providerJobId: "fixture-job",
        fetchImpl,
      });
    expect(await retrieve()).toEqual({ state: "running", detail: "processing" });
    expect(await retrieve()).toEqual({
      state: "ready",
      bytes: Buffer.alloc(4, 7),
      mimeType: "video/mp4",
    });
    expect(calls.at(-1)?.url).toBe(videoUrl);
  });

  test("Venice release asks for the delete only after storage", async () => {
    const { fetchImpl, calls } = scriptedFetch([file("video/mp4")]);
    expect(
      await releaseMediaJob({
        kind: "video",
        route: venice,
        providerJobId: "q-1",
        fetchImpl,
      }),
    ).toBe(true);
    expect(calls[0]?.body?.delete_media_on_completion).toBe(true);
  });

  test("ModelsLab: success downloads the output, a policy failure is failed", async () => {
    const route = {
      apiProvider: ApiProvider.MODELSLAB,
      providerModel: "wan2.6-i2v-flash",
    };
    const ok = scriptedFetch([
      json({ status: "success", output: ["https://cdn.example.com/v.mp4"] }),
      file("video/mp4", 5),
    ]);
    const ready = await retrieveMediaJob({
      kind: "video",
      route,
      providerJobId: "195386902",
      fetchImpl: ok.fetchImpl,
    });
    expect(ready?.state).toBe("ready");
    expect(ok.calls[0]?.url).toBe(
      "https://modelslab.com/api/v7/video-fusion/fetch/195386902",
    );
    expect(ok.calls[1]?.url).toBe("https://cdn.example.com/v.mp4");

    const bad = scriptedFetch([
      json({ status: "failed", message: "Input Prompt violates policy" }),
      json({ status: "failed", message: "Request failed, try new API call" }),
    ]);
    const failed = await retrieveMediaJob({
      kind: "video",
      route,
      providerJobId: "197041620",
      fetchImpl: bad.fetchImpl,
    });
    expect(failed).toEqual({
      state: "failed",
      detail: "failed: Request failed, try new API call",
      terminal: true,
    });
    expect(bad.calls).toHaveLength(2);
  });

  test("ModelsLab: an expired output URL is failed, not stored", async () => {
    const { fetchImpl } = scriptedFetch([
      json({ status: "success", output: ["https://cdn.example.com/v.mp4"] }),
      new Response("", { status: 404 }),
    ]);
    const result = await retrieveMediaJob({
      kind: "video",
      route: { apiProvider: ApiProvider.MODELSLAB, providerModel: "x" },
      providerJobId: "1",
      fetchImpl,
    });
    expect(result).toEqual({
      state: "failed",
      detail: "output download httpStatus (HTTP 404)",
    });
  });

  test("ModelsLab image recovery uses the catalog route and accepts a string proxy", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ status: "success", proxy_links: "https://cdn.example.com/image.png" }),
      file("image/png"),
    ]);
    expect(await retrieveMediaJob({
      kind: "image",
      route: { apiProvider: ApiProvider.MODELSLAB, providerModel: "z-image-base" },
      providerJobId: "image-job",
      fetchImpl,
    })).toMatchObject({ state: "ready", mimeType: "image/png" });
    expect(calls.map(({ url }) => url)).toEqual([
      "https://modelslab.com/api/v6/images/fetch/image-job",
      "https://cdn.example.com/image.png",
    ]);
  });

  test("ModelsLab music recovery keeps processing jobs and downloads completed tracks", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ status: "processing", output: null }),
      json({ status: "success", output: ["https://cdn.example.com/track.mp3"] }),
      file("audio/mpeg"),
    ]);
    const poll = () => retrieveMediaJob({
      kind: "music",
      route: { apiProvider: ApiProvider.MODELSLAB, providerModel: "music_v1" },
      providerJobId: "track-job",
      fetchImpl,
    });
    expect(await poll()).toEqual({ state: "running", detail: "processing" });
    expect(await poll()).toMatchObject({ state: "ready", mimeType: "audio/mpeg" });
    expect(calls[0]?.url).toBe("https://modelslab.com/api/v7/voice/fetch/track-job");
  });

  test("AI/ML API: unknown generation is failed, a generating one runs", async () => {
    const route = { apiProvider: ApiProvider.AIMLAPI, providerModel: "x" };
    const { fetchImpl, calls } = scriptedFetch([
      json(
        {
          error: { name: "NotFoundException", message: "Inference not found" },
        },
        404,
      ),
      json({ status: "generating" }),
    ]);
    expect(
      await retrieveMediaJob({
        kind: "video",
        route,
        providerJobId: "g-1",
        fetchImpl,
      }),
    ).toEqual({ state: "failed", detail: "HTTP 404: Inference not found" });
    expect(calls[0]?.url).toBe(
      "https://api.aimlapi.com/v2/video/generations?generation_id=g-1",
    );
    expect(
      await retrieveMediaJob({
        kind: "video",
        route,
        providerJobId: "g-1",
        fetchImpl,
      }),
    ).toEqual({ state: "running", detail: "generating" });
  });

  test("OpenRouter: a moderated job is failed with the provider's reason", async () => {
    const { fetchImpl } = scriptedFetch([
      json({
        status: "failed",
        error: "Generated video rejected by content moderation.",
      }),
    ]);
    expect(
      await retrieveMediaJob({
        kind: "video",
        route: { apiProvider: ApiProvider.OPENROUTER, providerModel: "x" },
        providerJobId: "gen-vid-1",
        fetchImpl,
      }),
    ).toEqual({
      state: "failed",
      detail: "failed: Generated video rejected by content moderation.",
      terminal: true,
    });
  });

  test("a provider without a retrieve API answers null", async () => {
    const { fetchImpl, calls } = scriptedFetch([]);
    expect(
      await retrieveMediaJob({
        kind: "music",
        route: { apiProvider: ApiProvider.MODELSLAB, providerModel: "music_gen" },
        providerJobId: "1",
        fetchImpl,
      }),
    ).toBeNull();
    expect(calls).toHaveLength(0);
  });
});

describe("mediaJobRoutes", () => {
  test("maps each Studio kind to its catalog routes", () => {
    expect(
      mediaJobRoutes("video", VideoGenModelId.WAN_3_0_UNCENSORED).map(
        (r) => r.apiProvider,
      ),
    ).toContain(ApiProvider.VENICE_AI);
    expect(
      mediaJobRoutes("sound", SoundEffectModelId.ELEVENLABS_SFX_V2),
    ).toEqual([
      expect.objectContaining({
        apiProvider: ApiProvider.VENICE_AI,
        providerModel: "elevenlabs-sound-effects-v2",
      }),
    ]);
    expect(mediaJobRoutes("video", "no-such-model")).toEqual([]);
  });
});
