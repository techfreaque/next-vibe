import { expect, test } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createFixtureDownload,
  type FixtureDownloadEvidence,
} from "./fixture-download";

test("records what a video download handed to the model without logging its URL or bytes", async () => {
  const clip = new Uint8Array([0, 0, 0, 8, 102, 116, 121, 112]);
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      switch (new URL(request.url).pathname) {
        case "/video":
          return new Response(clip, {
            headers: { "content-type": "application/octet-stream" },
          });
        case "/landing":
          return new Response("<html>", {
            headers: { "content-type": "text/html; private=do-not-log" },
          });
        default:
          return new Response(null, { status: 403 });
      }
    },
  });
  try {
    const records: FixtureDownloadEvidence[] = [];
    const download = createFixtureDownload(
      rootlessToolExecutionContext(),
      createEndpointLogger(false, "en-US"),
      (evidence) => {
        records.push(evidence);
      },
    );
    const result = await download([
      { url: new URL("/provider", server.url), isUrlSupportedByModel: true },
      { url: new URL("/denied", server.url), isUrlSupportedByModel: false },
      {
        url: new URL("/landing?private=do-not-log", server.url),
        isUrlSupportedByModel: false,
      },
      { url: new URL("/video", server.url), isUrlSupportedByModel: false },
    ]);

    expect(result[0]).toBeNull();
    expect(result[1]).toBeNull();
    expect(result[2]?.mediaType).toBe("text/html; private=do-not-log");
    expect(result[3]?.data).toEqual(clip);
    expect(records).toEqual([
      { disposition: "provider-url" },
      { disposition: "request" },
      { disposition: "provider-url", status: 403 },
      { disposition: "request" },
      { disposition: "response", status: 200, mimeType: "text/html" },
      {
        disposition: "downloaded",
        status: 200,
        mimeType: "text/html",
        byteLength: 6,
        container: "unrecognized",
      },
      { disposition: "request" },
      {
        disposition: "response",
        status: 200,
        mimeType: "application/octet-stream",
      },
      {
        disposition: "downloaded",
        status: 200,
        mimeType: "application/octet-stream",
        byteLength: 8,
        container: "iso-bmff",
      },
    ]);
  } finally {
    await server.stop(true);
  }
});
