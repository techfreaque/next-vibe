import { describe, expect, it, test } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createFixtureDownload,
  downloadVisionMedia,
  type FixtureDownloadEvidence,
  redirectEvidence,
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

test("downloads remote vision data and reports refusals without including URLs", async () => {
  const clip = new Uint8Array([0, 0, 0, 8, 102, 116, 121, 112]);
  const receipt = "00000000-0000-4000-8000-000000000003";
  const originalAppUrl = coreEnv.NEXT_PUBLIC_APP_URL;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      switch (new URL(request.url).pathname) {
        case "/video":
          return new Response(clip, {
            headers: { "content-type": "application/octet-stream" },
          });
        case "/empty":
          return new Response(null);
        case "/interrupted-body":
          return new Response(
            new ReadableStream({
              start(controller) {
                controller.enqueue(clip);
              },
            }),
            {
              headers: {
                "content-type": "image/png",
              },
            },
          );
        case "/api/private-audio":
          return new Response(null, {
            status: 401,
            headers: {
              "server-timing": `vibe-edge;desc="s2", vibe-edge-request;desc="${receipt}"`,
            },
          });
        case "/redirect":
          return new Response(null, {
            status: 302,
            headers: { location: "/video" },
          });
        case "/silent":
          return new Promise<Response>((resolve) => {
            setTimeout(() => resolve(new Response("late")), 2_000);
          });
        case "/redirect-to-silent":
          return new Response(null, {
            status: 302,
            headers: { location: "/silent" },
          });
        case "/refused":
          return new Response(null, {
            status: 302,
            headers: { location: "file:///unavailable" },
          });
        case "/challenge":
          return new Response("<!DOCTYPE html><title>Just a moment</title>", {
            status: 403,
            headers: {
              "content-type": "text/html; charset=UTF-8",
              "cf-mitigated": "challenge",
            },
          });
        case "/challenge-200":
          return new Response(
            "<!DOCTYPE html><html><title>Just a moment...</title></html>",
            { headers: { "content-type": "text/html; charset=UTF-8" } },
          );
        case "/page":
          return new Response(
            "<!DOCTYPE html><html><title>Holiday pictures</title></html>",
            { headers: { "content-type": "text/html; charset=UTF-8" } },
          );
        case "/signed":
          return new Response("URL signature expired\n", {
            status: 403,
            headers: { "content-type": "text/plain" },
          });
        default:
          return new Response(null, { status: 403 });
      }
    },
  });
  const context = rootlessToolExecutionContext();
  const logger = createEndpointLogger(false, "en-US");
  try {
    const load = (path: string) =>
      downloadVisionMedia(new URL(path, server.url), context, logger);
    expect(await load("/redirect")).toMatchObject({
      ok: true,
      data: Buffer.from(clip),
      mediaType: "application/octet-stream",
      evidence: {
        disposition: "downloaded",
        status: 200,
        container: "iso-bmff",
        redirectHops: 1,
      },
    });
    expect(await load("/empty")).toMatchObject({
      ok: false,
      evidence: { disposition: "empty", status: 200 },
    });
    expect(await load("/missing?private=do-not-log")).toMatchObject({
      ok: false,
      evidence: { disposition: "http-failure", status: 403 },
    });
    // A foreign host's plain-text refusal says why (expired signed link).
    expect(await load("/signed?oe=do-not-log")).toMatchObject({
      ok: false,
      evidence: {
        disposition: "http-failure",
        status: 403,
        mimeType: "text/plain",
        failureBodyStart: "URL signature expired",
      },
    });
    // A bot challenge is named: no header change or retry loads it.
    expect(await load("/challenge")).toMatchObject({
      ok: false,
      evidence: { disposition: "http-failure", status: 403, botChallenge: true },
    });
    // The same check answered with 200 is the same block; a real page is not.
    expect(await load("/challenge-200")).toMatchObject({
      ok: false,
      evidence: {
        disposition: "policy-refusal",
        status: 200,
        botChallenge: true,
        challengeMarker: "interstitial-title",
      },
    });
    expect(await load("/page")).toMatchObject({
      ok: true,
      evidence: { disposition: "downloaded", mimeType: "text/html" },
    });
    expect((await load("/missing")).evidence).not.toHaveProperty(
      "botChallenge",
    );
    const deniedPath = "/api/private-audio?token=do-not-log";
    const externalDenial = await load(deniedPath);
    expect(externalDenial.evidence).not.toHaveProperty("edgeRequestId");
    coreEnv.NEXT_PUBLIC_APP_URL = server.url.origin;
    const ownDenial = await load(deniedPath);
    expect(ownDenial).toMatchObject({
      ok: false,
      evidence: {
        disposition: "http-failure",
        status: 401,
        redirectHops: 0,
        terminalOwnPathKind: "api",
        edgeRequestId: receipt,
        edgeTimingNode: "s2",
      },
    });
    expect(JSON.stringify(ownDenial)).not.toContain("do-not-log");
    expect(await load("/refused")).toEqual({
      ok: false,
      evidence: {
        disposition: "policy-refusal",
        redirectHops: 1,
        policyReason: "URL must use http or https",
        redirectHosts: [expect.stringMatching(/^[a-z]+:$/)],
        host: "127.0.0.1",
        elapsedMs: expect.any(Number),
      },
    });
    // A host that never answers is cut at the caller's media budget and named.
    expect(
      await downloadVisionMedia(
        new URL("/redirect-to-silent", server.url),
        context,
        logger,
        { deadlineMs: 50 },
      ),
    ).toMatchObject({
      ok: false,
      evidence: {
        disposition: "transport-failure",
        transportStage: "headers",
        transportHost: "127.0.0.1",
        transportHop: 1,
        callerAborted: false,
        deadlineFired: true,
        host: "127.0.0.1",
      },
    });
    expect(
      await downloadVisionMedia(
        new URL("/video", server.url),
        { ...context, abortSignal: AbortSignal.abort() },
        logger,
      ),
    ).toMatchObject({
      ok: false,
      evidence: {
        disposition: "transport-failure",
        transportStage: "url-check",
        transportHost: "127.0.0.1",
        transportHop: 0,
        callerAborted: true,
        deadlineFired: false,
      },
    });
    expect(
      await downloadVisionMedia(
        new URL("/interrupted-body", server.url),
        context,
        logger,
        { deadlineMs: 200 },
      ),
    ).toMatchObject({
      ok: false,
      evidence: {
        disposition: "transport-failure",
        transportStage: "body",
        deadlineFired: true,
        status: 200,
        mimeType: "image/png",
        byteLength: clip.byteLength,
      },
    });
  } finally {
    coreEnv.NEXT_PUBLIC_APP_URL = originalAppUrl;
    await server.stop(true);
  }
});

test("createFixtureDownload refuses non-http URLs and redirects to non-http schemes", async () => {
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      if (new URL(request.url).pathname === "/hop-to-file") {
        return new Response(null, {
          status: 302,
          headers: { location: "file:///etc/passwd" },
        });
      }
      return new Response("ok");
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
      { url: new URL("file:///etc/hosts"), isUrlSupportedByModel: false },
      {
        url: new URL("/hop-to-file", server.url),
        isUrlSupportedByModel: false,
      },
    ]);
    expect(result).toEqual([null, null]);
    expect(records).toEqual([
      { disposition: "request" },
      { disposition: "policy-refusal" },
      { disposition: "request" },
      { disposition: "policy-refusal" },
    ]);
  } finally {
    await server.stop(true);
  }
});

describe("redirectEvidence (prod euhBY_Qjz6gxBvzM)", () => {
  it("flags a chain through a sign-in host and keeps plain chains unflagged", () => {
    expect(
      redirectEvidence(["drive.usercontent.google.com", "accounts.google.com"]),
    ).toEqual({
      redirectHosts: ["drive.usercontent.google.com", "accounts.google.com"],
      signInRequired: true,
    });
    expect(redirectEvidence(["cdn.example.com"])).toEqual({
      redirectHosts: ["cdn.example.com"],
    });
    expect(redirectEvidence([])).toEqual({});
    expect(redirectEvidence(undefined)).toEqual({});
  });
});

test("loads a video link above the message upload limit, but no picture of that size", async () => {
  // Prod 2026-12-30 5v92eINXKevsG-gZ: a 31 MB MP4 link was refused although
  // describe_video shrinks every video before the model sees it.
  const size = MAX_UPLOAD_BYTES + 1;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: (request) =>
      new Response(new Uint8Array(size), {
        headers: {
          "content-type": new URL(request.url).pathname.slice(1),
        },
      }),
  });
  try {
    const load = (path: string): ReturnType<typeof downloadVisionMedia> =>
      downloadVisionMedia(
        new URL(path, server.url),
        rootlessToolExecutionContext(),
        createEndpointLogger(false, "en-US"),
      );
    const video = await load("/video/mp4");
    expect(video.ok && video.data.byteLength).toBe(size);
    expect(await load("/image/png")).toMatchObject({
      ok: false,
      evidence: { disposition: "too-large", status: 200 },
    });
  } finally {
    await server.stop(true);
  }
});
