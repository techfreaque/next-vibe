/**
 * fetch-url-content saveTo: the turn's slow-phase warning must learn whose
 * time a download was. A 73 s incognito video download (direct lane) carried
 * no lanes and read as our own slow tool execution (prod 2026-12-15).
 */

import { expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createCliBypassUser } from "next-vibe/platforms/cli/auth/cli-bypass-user";
import { Platform } from "next-vibe/platforms/platforms";

import { getStorageAdapter } from "../../chat/storage";
import { scopedTranslation } from "./i18n";
import { FetchUrlSaveRepository, underDocuments } from "./save-file";
import { takeFetchUrlTurnTiming } from "./turn-timing-evidence";

const SITE_MS = 120;

function slowSite(): typeof globalThis.fetch {
  return Object.assign(
    async (input: string | URL | Request): Promise<Response> => {
      const url = input instanceof Request ? input.url : String(input);
      if (URL.parse(url)?.hostname !== "files.example.com") {
        // The scraper lanes: the site refuses them too.
        return Response.json({ solution: { statusCode: 403, verified: true } });
      }
      if (url.endsWith("/robots.txt")) {
        return new Response("", { status: 404 });
      }
      if (url.endsWith("/private/clip.mp4")) {
        return new Response("", { status: 403 });
      }
      await new Promise<void>((resolve) => {
        setTimeout(resolve, SITE_MS);
      });
      return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
        status: 200,
        headers: { "content-type": "video/mp4" },
      });
    },
    { preconnect: globalThis.fetch.preconnect },
  );
}

function incognitoCall(
  toolCallId: string,
): ReturnType<typeof rootlessToolExecutionContext> {
  return {
    ...rootlessToolExecutionContext(),
    callerToolCallId: toolCallId,
    threadId: toolCallId,
    rootFolderId: DefaultFolderId.INCOGNITO,
  };
}

it("records the direct download lane of an incognito saveTo for the slow-turn warning", async () => {
  const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
    async (file, metadata) => ({
      url: `/api/en-GLOBAL/agent/chat/files/${metadata.threadId}/clip.mp4`,
      fileId: "clip",
      metadata: {
        id: "clip",
        filename: metadata.filename,
        originalFilename: metadata.filename,
        mimeType: metadata.mimeType,
        size: file instanceof File ? file.size : file.byteLength,
        uploadedAt: new Date(),
        threadId: metadata.threadId,
      },
    }),
  );
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const toolCallId = `call_${crypto.randomUUID()}`;
  try {
    const result = await FetchUrlSaveRepository.saveToFile({
      url: "https://files.example.com/media/clip.mp4",
      saveTo: "/documents/",
      user: createCliBypassUser(),
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      platform: Platform.NEXT_API,
      toolExecutionContext: incognitoCall(toolCallId),
      fetchImpl: slowSite(),
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);

    const lanes = takeFetchUrlTurnTiming(incognitoCall(toolCallId));
    expect(lanes?.winningLane).toBe("direct");
    expect(lanes?.laneMemory).toBe("none");
    if (!lanes?.directLaneMs) {
      expect.unreachable("direct lane time missing");
    }
    // The site's time is the direct lane's, not ours.
    expect(lanes.directLaneMs).toBeGreaterThanOrEqual(SITE_MS - 10);
    // However slow this machine is, only the remainder counts as ours.
    expect(lanes.fetchMs).toBeGreaterThanOrEqual(lanes.directLaneMs);
    expect(lanes.ownMs).toBe(lanes.fetchMs - lanes.directLaneMs);
  } finally {
    upload.mockRestore();
  }
});

it("records the lanes of a saveTo download every lane refused", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const toolCallId = `call_${crypto.randomUUID()}`;
  {
    const result = await FetchUrlSaveRepository.saveToFile({
      url: "https://files.example.com/private/clip.mp4",
      saveTo: "/documents/",
      user: createCliBypassUser(),
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      platform: Platform.NEXT_API,
      toolExecutionContext: incognitoCall(toolCallId),
      fetchImpl: slowSite(),
    });
    expect(result.success).toBe(false);
    const lanes = takeFetchUrlTurnTiming(incognitoCall(toolCallId));
    expect(typeof lanes?.directLaneMs).toBe("number");
    expect(lanes?.winningLane).toBeUndefined();
    // The scraper lane ran after the direct lane; the site refused both.
    expect(lanes?.siteRefusalStatus).toBe(403);
  }
});

it("records the fetch time when no scraper or direct lane ran", async () => {
  const { recordFetchLaneTiming } = await import("./turn-timing-evidence");
  recordFetchLaneTiming({
    call: { threadId: undefined, callerToolCallId: "call-no-lane" },
    startedAt: Date.now() - 40,
    phases: [],
    lane: undefined,
    winningLane: undefined,
    laneMemory: undefined,
    cacheLookupMs: 3,
    directLane: undefined,
  });
  const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "call-no-lane" });
  expect(lanes?.fetchMs).toBeGreaterThanOrEqual(40);
  expect(lanes?.ownMs).toBe(lanes?.fetchMs);
  expect(lanes?.directLaneMs).toBeUndefined();
});

it("rejects an unwritable destination before downloading", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const fetchImpl = Object.assign(
    mock(async () => new Response()),
    {
      preconnect: fetch.preconnect,
    },
  );
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/clip.mp4",
    saveTo: "/threads/clip.mp4",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: rootlessToolExecutionContext(),
    fetchImpl,
  });
  expect(result.success).toBe(false);
  expect(result.success ? null : httpFailureSource(result)).toMatchObject({
    denialCode: "fetch-save-destination-not-writable",
  });
  expect(fetchImpl).not.toHaveBeenCalled();
});

it("preserves the robots refusal as a separate saveTo failure class", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/private/clip.mp4",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl: Object.assign(
      async () => new Response("User-agent: *\nDisallow: /private/"),
      { preconnect: globalThis.fetch.preconnect },
    ),
  });
  takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-save-robots-disallowed",
    });
  }
});

it("names a file over the size limit as such and says that a repeat fails", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const bytes = 60 * 1024 * 1024;
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/data/all.csv",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl: Object.assign(
      async (input: string | URL | Request) =>
        String(input instanceof Request ? input.url : input).endsWith(
          "/robots.txt",
        )
          ? new Response("User-agent: *\nAllow: /")
          : new Response("a", {
              headers: {
                "content-type": "text/csv",
                "content-length": String(bytes),
              },
            }),
      { preconnect: globalThis.fetch.preconnect },
    ),
  });
  takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain("50 MB");
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-file-too-large",
      evidence: { bytes, mimeType: "text/csv" },
    });
  }
});

it("sends a video over the size limit to the tools that open links", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const bytes = 60 * 1024 * 1024;
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/data/clip.mp4",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl: Object.assign(
      async (input: string | URL | Request) =>
        String(input instanceof Request ? input.url : input).endsWith(
          "/robots.txt",
        )
          ? new Response("User-agent: *\nAllow: /")
          : new Response("a", {
              headers: {
                "content-type": "video/mp4",
                "content-length": String(bytes),
              },
            }),
      { preconnect: globalThis.fetch.preconnect },
    ),
  });
  takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain("trim_video");
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-file-too-large",
      evidence: { bytes, mimeType: "video/mp4" },
    });
  }
});

it("keeps a rejected redirect separate from saveTo argument validation", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const fetchImpl = Object.assign(
    mock(async (input: string | URL | Request) =>
      String(input instanceof Request ? input.url : input).endsWith(
        "/robots.txt",
      )
        ? new Response("", { status: 404 })
        : new Response(null, {
            status: 302,
            headers: { location: "https://[" },
          }),
    ),
    { preconnect: globalThis.fetch.preconnect },
  );
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/files/clip.mp4",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl,
  });
  takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(result.success).toBe(false);
  expect(result.success ? null : httpFailureSource(result)).toEqual({
    stage: "handler-result",
    denialCode: "fetch-save-address-refused",
    evidence: { phase: "target-request", dnsOutcome: null },
  });
  expect(fetchImpl).toHaveBeenCalledTimes(2);
});

it("keeps a robots reset distinct from a policy denial and never starts a download", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const requests: string[] = [];
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/files/clip.mp4",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl: Object.assign(
      async (input: string | URL | Request) => {
        requests.push(input instanceof Request ? input.url : String(input));
        return Promise.reject(
          Object.assign(new Error("Fixture reset"), { code: "ECONNRESET" }),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  });
  const lanes = takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(requests).toEqual(["https://example.org/robots.txt"]);
  expect(lanes?.winningLane).toBeUndefined();
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toBe(t("get.errors.robotsConnectionReset"));
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-robots-connection-reset",
      evidence: { phase: "robots-request" },
    });
  }
});

it("reports an empty download when the target responds with HTTP 200", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const callId = `call_${crypto.randomUUID()}`;
  const result = await FetchUrlSaveRepository.saveToFile({
    url: "https://example.org/files/empty.csv",
    saveTo: "/documents/",
    user: createCliBypassUser(),
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    platform: Platform.NEXT_API,
    toolExecutionContext: incognitoCall(callId),
    fetchImpl: Object.assign(
      async (input: string | URL | Request) => {
        const url = input instanceof Request ? input.url : String(input);
        return new Response(null, {
          status: url.endsWith("/robots.txt") ? 404 : 200,
        });
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  });
  takeFetchUrlTurnTiming(incognitoCall(callId));
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toBe(t("get.errors.saveTo.empty"));
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-save-empty",
      evidence: { status: 200, bodyBytes: 0 },
    });
  }
});

it("puts a bare name under /documents/ and leaves a named place alone", () => {
  for (const [sent, path] of [
    ["shops.csv", "/documents/shops.csv"],
    ["/shops.csv", "/documents/shops.csv"],
    ["/data/shops.csv", "/documents/data/shops.csv"],
    ["data/shops.csv", "/documents/data/shops.csv"],
    ["data/", "/documents/data/"],
    ["/uploads/shops.csv", "/documents/shops.csv"],
    ["uploads/2026-12/shops.csv", "/documents/2026-12/shops.csv"],
    ["/uploads/", "/documents/"],
    ["/gens", "/documents/"],
  ] as const) {
    expect(underDocuments(sent, defaultLocale)).toBe(path);
  }
  for (const kept of [
    "/documents/a.csv",
    "documents/a.csv",
    "/threads/a.csv",
    "threads/a.csv",
    "../a.csv",
    "~/a.csv",
    "C:/a.csv",
  ]) {
    expect(underDocuments(kept, defaultLocale)).toBe(kept);
  }
});
