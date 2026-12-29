/**
 * Direct-first lane: static public hosts are fetched by our own server first;
 * Scrappey only runs when the direct fetch is blocked or fails.
 */

import { describe, expect, it, mock, spyOn } from "bun:test";

import { Environment, VibeMode } from "../../../env/env-util";

let resolverUnavailable = false;
let hostMissing = false;
mock.module("node:dns/promises", () => ({
  lookup: (): Promise<{ address: string; family: number }[]> =>
    hostMissing
      ? Promise.reject(Object.assign(new Error("Fixture NXDOMAIN"), { code: "ENOTFOUND" }))
      : resolverUnavailable
        ? Promise.reject(Object.assign(new Error("Fixture DNS failure"), { code: "EAI_AGAIN" }))
        : Promise.resolve([{ address: "93.184.216.34", family: 4 }]),
}));
mock.module("../../../core/env", () => ({
  coreEnv: {
    NODE_ENV: Environment.PRODUCTION,
    IS_PREVIEW_MODE: false,
    NEXT_PUBLIC_VIBE_MODE: VibeMode.CLOUD,
  },
}));

const loadModules = async (): Promise<{
  service: ReturnType<
    (typeof import("./repository"))["FetchUrlContentRepository"]["getFetchUrlService"]
  >;
  storage: typeof import("../../chat/storage");
}> => {
  const { agentEnv } = await import("../../env");
  agentEnv.SCRAPPEY_API_KEY = "direct-first-fixture";
  agentEnv.SCRAPINGBEE_API_KEY = undefined;
  const { FetchUrlContentRepository } = await import("./repository");
  return {
    service: FetchUrlContentRepository.getFetchUrlService(),
    storage: await import("../../chat/storage"),
  };
};

function routedFetch(
  calls: string[],
  respond: (url: string) => Response,
): typeof globalThis.fetch {
  return Object.assign(
    (input: string | URL | Request): Promise<Response> => {
      calls.push(String(input));
      return Promise.resolve(respond(String(input)));
    },
    { preconnect: globalThis.fetch.preconnect },
  );
}

const RAW_URL = "https://raw.githubusercontent.com/example/repo/main/README.md";

describe("direct-first lane", () => {
  it("does not render a page when temporary DNS failure prevented its robots check", async () => {
    const { service, storage } = await loadModules();
    const cache = spyOn(storage.getStorageAdapter(), "listFilesByThread").mockResolvedValue([]);
    const calls: string[] = [];
    resolverUnavailable = true;
    try {
      const result = await service.fetchUrl(
        `${RAW_URL}?case=temporary-dns`,
        routedFetch(calls, () => new Response("unexpected")),
      );
      expect(result).toMatchObject({
        ok: false,
        directOnlyReason: "robots-policy",
        directLane: { outcome: "robots-unavailable" },
      });
      expect(calls).toEqual([]);
    } finally {
      resolverUnavailable = false;
      cache.mockRestore();
    }
  });

  it("starts no paid render lane for a host that does not exist", async () => {
    const { service, storage } = await loadModules();
    const cache = spyOn(storage.getStorageAdapter(), "listFilesByThread").mockResolvedValue([]);
    const calls: string[] = [];
    hostMissing = true;
    try {
      const result = await service.fetchUrl(
        "https://retired-domain.example/some/page",
        routedFetch(calls, () => new Response("unexpected")),
      );
      expect(result).toMatchObject({
        ok: false,
        failureStage: "direct-fetch",
        directLane: { outcome: "ssrf-refused", refusal: "URL host does not exist" },
      });
      // Neither Scrappey nor the site was contacted.
      expect(calls).toEqual([]);
    } finally {
      hostMissing = false;
      cache.mockRestore();
    }
  });

  it.each(["application/json", "application/x-ndjson", "application/rdap+json"])(
    "returns a direct %s body without treating its strings as HTML",
    async (contentType) => {
      const { service, storage } = await loadModules();
      const cache = spyOn(
        storage.getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const calls: string[] = [];
      const record = JSON.stringify({ label: "<html>captcha</html>  example" });
      const body =
        contentType === "application/x-ndjson" ? `${record}\n${record}\n` : record;
      try {
        const result = await service.fetchUrl(
          `${RAW_URL}?case=${contentType}`,
          routedFetch(calls, (url) =>
            url.endsWith("/robots.txt")
              ? new Response(null, { status: 404 })
              : new Response(body, {
                  headers: { "content-type": `${contentType}; charset=utf-8` },
                }),
          ),
        );
        expect(result).toMatchObject({
          ok: true,
          data: { content: body, statusCode: 200 },
          directLane: { outcome: "recovered", contentType },
        });
        expect(calls).toHaveLength(2);
      } finally {
        cache.mockRestore();
      }
    },
  );

  it.each(["text/plain", "text/markdown"])(
    "returns a direct %s body verbatim without running HTML conversion",
    async (contentType) => {
      const { service, storage } = await loadModules();
      const cache = spyOn(
        storage.getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const htmlConversion = await import("./html-conversion");
      const convert = spyOn(htmlConversion, "convertHtmlInWorker");
      const calls: string[] = [];
      const body = "# Heading\n\nfn map<T>(x: T) -> Result<T> { /* *raw* */ }\n";
      try {
        const result = await service.fetchUrl(
          `${RAW_URL}?case=${contentType}`,
          routedFetch(calls, (url) =>
            url.endsWith("/robots.txt")
              ? new Response(null, { status: 404 })
              : new Response(body, {
                  headers: { "content-type": `${contentType}; charset=utf-8` },
                }),
          ),
        );
        expect(result).toMatchObject({
          ok: true,
          data: { content: body, statusCode: 200 },
          directLane: { outcome: "recovered", contentType },
        });
        expect(convert).not.toHaveBeenCalled();
      } finally {
        convert.mockRestore();
        cache.mockRestore();
      }
    },
  );

  it("delivers a seed host from our own fetch without calling the scraper", async () => {
    const { looksLikeBotChallenge } = await import("./direct-first");
    expect(looksLikeBotChallenge("# plain readme about a captcha")).toBe(false);
    const { service, storage } = await loadModules();
    const cache = spyOn(
      storage.getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const calls: string[] = [];
    try {
      const result = await service.fetchUrl(
        `${RAW_URL}?case=seed-ok`,
        routedFetch(calls, (url) =>
          url.endsWith("/robots.txt")
            ? new Response("", { status: 404 })
            : new Response("# Hello\n\nstatic body", {
                headers: { "content-type": "text/plain" },
              }),
        ),
      );
      expect(result.ok).toBe(true);
      expect(result.requestModePreference?.directFirst).toEqual({
        source: "seed",
        outcome: "recovered",
        status: 200,
        blocked: false,
      });
      expect(result.directLane?.outcome).toBe("recovered");
      expect(calls.some((url) => url.includes("scrappey"))).toBe(false);
    } finally {
      cache.mockRestore();
    }
  });

  it("identifies a media CDN video with our own fetch and calls no scraper", async () => {
    const { service, storage } = await loadModules();
    const cache = spyOn(
      storage.getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const calls: string[] = [];
    try {
      const result = await service.fetchUrl(
        "https://video.twimg.com/ext_tw_video/1/pu/vid/720x1280/clip.mp4",
        routedFetch(calls, (url) =>
          url.endsWith("/robots.txt")
            ? new Response("", { status: 404 })
            : new Response("binary", {
                headers: { "content-type": "video/mp4" },
              }),
        ),
      );
      expect(result).toMatchObject({
        ok: false,
        directOnlyReason: "unsupported-content-type",
        directLane: { outcome: "unsupported-content-type" },
      });
      expect(calls.some((url) => url.includes("scrappey"))).toBe(false);
    } finally {
      cache.mockRestore();
    }
  });

  it("falls through to the scraper when the direct fetch is blocked", async () => {
    const { service, storage } = await loadModules();
    const cache = spyOn(
      storage.getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const calls: string[] = [];
    try {
      const result = await service.fetchUrl(
        `${RAW_URL}?case=blocked`,
        routedFetch(calls, (url) => {
          if (url.includes("scrappey")) {
            return Response.json({
              solution: {
                statusCode: 200,
                verified: true,
                response: "<html><body>scraped</body></html>",
                currentUrl: url,
              },
            });
          }
          return url.endsWith("/robots.txt")
            ? new Response("", { status: 404 })
            : new Response("denied", { status: 403 });
        }),
      );
      expect(result.requestModePreference?.directFirst).toMatchObject({
        source: "seed",
        outcome: "http-status",
        status: 403,
        blocked: true,
      });
      expect(calls.some((url) => url.includes("scrappey"))).toBe(true);
    } finally {
      cache.mockRestore();
    }
  });

  it("learns a host from a direct fetch that delivered and tries it first next time", async () => {
    const { service, storage } = await loadModules();
    const cache = spyOn(
      storage.getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const respond = (url: string): Response => {
      if (url.includes("scrappey")) {
        return new Response("", { status: 403 });
      }
      return url.endsWith("/robots.txt")
        ? new Response("", { status: 404 })
        : new Response("static file", {
            headers: { "content-type": "text/plain" },
          });
    };
    try {
      const first = await service.fetchUrl(
        "https://files.learned-host.test/a.txt",
        routedFetch([], respond),
      );
      expect(first.ok).toBe(true);
      expect(first.requestModePreference?.directFirst).toBeNull();
      service.clearScrappeyAccountHold();
      const calls: string[] = [];
      const second = await service.fetchUrl(
        "https://files.learned-host.test/b.txt",
        routedFetch(calls, respond),
      );
      expect(second.requestModePreference?.directFirst).toEqual({
        source: "learned",
        outcome: "recovered",
        status: 200,
        blocked: false,
      });
      expect(calls.some((url) => url.includes("scrappey"))).toBe(false);
    } finally {
      service.clearScrappeyAccountHold();
      cache.mockRestore();
    }
  });

  it("treats a small HTML challenge page as blocked", async () => {
    const { looksLikeBotChallenge, isDirectBlock } =
      await import("./direct-first");
    expect(
      looksLikeBotChallenge(
        "<html><head><title>Just a moment...</title></head></html>",
      ),
    ).toBe(true);
    expect(looksLikeBotChallenge("x".repeat(70_000))).toBe(false);
    expect(
      isDirectBlock({ outcome: "bot-challenge", deadlineMs: 1, elapsedMs: 1 }),
    ).toBe(true);
    expect(
      isDirectBlock({
        outcome: "http-status",
        status: 404,
        deadlineMs: 1,
        elapsedMs: 1,
      }),
    ).toBe(false);
    expect(
      isDirectBlock({ outcome: "deadline", deadlineMs: 1, elapsedMs: 1 }),
    ).toBe(false);
  });

  it("distinguishes an interstitial from an article mentioning access errors", async () => {
    const { botChallengeMarker } = await import("./direct-first");
    const article =
      "<html><title>Access denied while installing CAPTCHA</title>" +
      "<main>Verify you are a human is a common message. Just a moment is another.</main></html>";
    expect(botChallengeMarker(article)).toBeNull();
    expect(
      botChallengeMarker(
        '<html><title>Verify you are human</title><div class="g-recaptcha"></div></html>',
      ),
    ).toBe("human-verification");
    expect(
      botChallengeMarker(
        "<html><title>Access Denied</title><main>Request rejected</main></html>",
      ),
    ).toBe("access-denied");
    const check =
      '<html><title>gallery.example | Verification</title><div class="challenge-container"></div>';
    expect(
      botChallengeMarker(`${check}<script>location.reload()</script></html>`),
    ).toBe("human-verification");
    // The same words without the script that clears the check are content.
    expect(botChallengeMarker(`${check}</html>`)).toBeNull();
  });

  it("keeps a host learned when robots.txt disallows only one path", async () => {
    const { isHostWideDirectBlock } = await import("./direct-first");
    expect(
      isHostWideDirectBlock({
        outcome: "robots-disallowed",
        deadlineMs: 1,
        elapsedMs: 1,
      }),
    ).toBe(false);
    expect(
      isHostWideDirectBlock({
        outcome: "http-status",
        status: 403,
        deadlineMs: 1,
        elapsedMs: 1,
      }),
    ).toBe(true);
  });
});
