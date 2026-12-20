import { expect, it, mock } from "bun:test";

import { ApiProvider } from "../../models/models";
import { retrieveMediaJob } from "./retrieve";

function fixtureFetch(...responses: Response[]): typeof globalThis.fetch {
  return Object.assign(
    mock(async () => responses.shift() ?? new Response(null, { status: 404 })),
    { preconnect: fetch.preconnect },
  );
}

it("distinguishes a Venice terminal video reply from an active job", async () => {
  const retrieve = (response: Response) =>
    retrieveMediaJob({
      kind: "video",
      route: { apiProvider: ApiProvider.VENICE_AI, providerModel: "video-fixture" },
      providerJobId: "fixture-job",
      fetchImpl: fixtureFetch(response),
    });

  await expect(retrieve(Response.json({ status: "PROCESSING" }))).resolves.toEqual({
    state: "running",
    detail: "PROCESSING",
  });
  await expect(retrieve(Response.json({ status: "COMPLETED" }))).resolves.toEqual({
    state: "failed",
    detail: "completed without a retrievable video",
  });
  await expect(retrieve(Response.json({ credits_refunded: false, error: "Generation failed" }))).resolves.toEqual({
    state: "failed",
    detail: "HTTP 200: Generation failed",
  });
});

it("recovers AI/ML video arrays and keeps processing jobs active", async () => {
  const bytes = new Uint8Array([0, 0, 0, 24]);
  const route = { apiProvider: ApiProvider.AIMLAPI, providerModel: "video-fixture" };
  const providerJobId = "fixture-job";
  await expect(retrieveMediaJob({
    kind: "video",
    route,
    providerJobId,
    fetchImpl: fixtureFetch(Response.json({ status: "processing" })),
  })).resolves.toEqual({ state: "running", detail: "processing" });
  await expect(retrieveMediaJob({
    kind: "video",
    route,
    providerJobId,
    fetchImpl: fixtureFetch(
      Response.json({ status: "completed", video: [{ url: "https://example.test/fixture.mp4" }] }),
      new Response(bytes, { headers: { "content-type": "video/mp4" } }),
    ),
  })).resolves.toEqual({ state: "ready", bytes: Buffer.from(bytes), mimeType: "video/mp4" });
});
