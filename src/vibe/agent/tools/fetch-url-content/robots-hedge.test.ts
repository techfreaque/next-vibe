import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { VibeMode } from "next-vibe/env/env-util";

import { getStorageAdapter } from "../../chat/storage";
import { agentEnv } from "../../env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";

const service = FetchUrlContentRepository.getFetchUrlService();
const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const originalPrimary = agentEnv.SCRAPPEY_API_KEY;
const originalSecondary = agentEnv.SCRAPINGBEE_API_KEY;
const originalHedge = service.BROWSER_QUIET_HEDGE_MS;
const originalEarlyProbe = service.EARLY_DIRECT_PROBE;

beforeEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  agentEnv.SCRAPPEY_API_KEY = "scraper-test-key";
  agentEnv.SCRAPINGBEE_API_KEY = undefined;
  service.clearScrappeyAccountHold();
  service.memory.clearLaneMemoryForTest();
  Object.defineProperty(service, "EARLY_DIRECT_PROBE", {
    value: true,
    configurable: true,
  });
});

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
  agentEnv.SCRAPPEY_API_KEY = originalPrimary;
  agentEnv.SCRAPINGBEE_API_KEY = originalSecondary;
  Object.defineProperty(service, "EARLY_DIRECT_PROBE", {
    value: originalEarlyProbe,
    configurable: true,
  });
  Object.defineProperty(service, "BROWSER_QUIET_HEDGE_MS", {
    value: originalHedge,
    configurable: true,
  });
});

function hanging(signal: AbortSignal | null | undefined): Promise<Response> {
  const { promise, reject } = Promise.withResolvers<Response>();
  const onAbort = (): void =>
    reject(new DOMException("cancelled", "AbortError"));
  if (signal?.aborted) {
    onAbort();
  } else {
    signal?.addEventListener("abort", onAbort, { once: true });
  }
  return promise;
}

it.each([false, true])(
  "settles a retrieved robots refusal (premium request started: %s)",
  async (waitForPremium) => {
    if (waitForPremium) {
      Object.defineProperty(service, "BROWSER_QUIET_HEDGE_MS", {
        value: 5,
        configurable: true,
      });
    }
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const premiumStarted = Promise.withResolvers<void>();
    const lanes: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(String(input));
        if (url.pathname === "/robots.txt") {
          if (waitForPremium) {
            await premiumStarted.promise;
          }
          return new Response("User-agent: *\nDisallow: /private\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        if (url.hostname !== "publisher.scrappey.com") {
          lanes.push("target-page");
          return new Response("Target must not be read");
        }
        const body = String(init?.body);
        if (!body.includes('"requestType":"request"')) {
          lanes.push("browser");
          return hanging(init?.signal);
        }
        if (body.includes('"premiumProxy":true')) {
          lanes.push("premium");
          premiumStarted.resolve();
          return hanging(init?.signal);
        }
        lanes.push("request");
        return Response.json(
          {
            data: "error",
            error:
              "Cloudflare was not solved on requestType request, cookies invalid, solve again: CODE-0004",
            solution: { verified: false },
          },
          { status: 500 },
        );
      },
      { preconnect: fetch.preconnect },
    );
    try {
      const result = await service.fetchUrl(
        `https://robots-${crypto.randomUUID()}.test/private/page`,
        fixture,
      );
      expect(result).toMatchObject({
        ok: false,
        directLane: { outcome: "robots-disallowed", robotsStatus: 200 },
        scraperAttempts: waitForPremium
          ? [
              { mode: "browser", cancelledByHedge: true },
              { mode: "request", ok: false, proxyErrorCode: "CODE-0004" },
              { mode: "request", cancelledByHedge: true },
            ]
          : [{ mode: "browser", cancelledByHedge: true }],
      });
      if (waitForPremium) {
        expect(result.scraperAttempts?.[1]?.cancelledByHedge).toBeUndefined();
      }
      expect(lanes).toEqual(
        waitForPremium ? ["browser", "request", "premium"] : ["browser"],
      );
    } finally {
      list.mockRestore();
    }
  },
);

it("ends the scrapers when the address is a file and no page", async () => {
  const list = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockResolvedValue([]);
  const lanes: string[] = [];
  const fixture: typeof fetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      if (url.pathname === "/robots.txt") {
        return new Response("", { status: 404 });
      }
      if (url.hostname !== "publisher.scrappey.com") {
        return new Response("video", {
          headers: { "content-type": "video/mp4" },
        });
      }
      lanes.push("scraper");
      return hanging(init?.signal);
    },
    { preconnect: fetch.preconnect },
  );
  try {
    const result = await service.fetchUrl(
      `https://file-${crypto.randomUUID()}.test/clip`,
      fixture,
    );
    expect(result).toMatchObject({
      ok: false,
      directOnlyReason: "unsupported-content-type",
      directLane: { outcome: "unsupported-content-type" },
      scraperAttempts: [{ mode: "browser", cancelledByHedge: true }],
    });
    expect(lanes).toEqual(["scraper"]);
  } finally {
    list.mockRestore();
  }
});

it.each([
  { status: 404, final: true },
  { status: 526, final: true },
  // A busy site or a bot wall can still let a browser in.
  { status: 503, final: false },
])(
  "asks the scrapers about a page that answers us $status only when they can help",
  async ({ status, final }) => {
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const fixture: typeof fetch = Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(String(input));
        if (url.pathname === "/robots.txt") {
          return new Response("", { status: 404 });
        }
        if (url.hostname !== "publisher.scrappey.com") {
          return new Response("", { status });
        }
        await Bun.sleep(50);
        return init?.signal?.aborted
          ? hanging(init.signal)
          : Response.json(
              { data: "error", error: "CODE-0031", solution: {} },
              { status: 500 },
            );
      },
      { preconnect: fetch.preconnect },
    );
    const url = `https://gone-${crypto.randomUUID()}.test/page`;
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const fetchUrl = service.fetchUrl.bind(service);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((address) =>
      fetchUrl(address, fixture),
    );
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        scopedTranslation.scopedT("en-US").t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: final ? { statusCode: status, content: "" } : { content: "" },
      });
      // A supplier that failed on its own stays an error.
      expect(error).toHaveBeenCalledTimes(final ? 0 : 1);
    } finally {
      scrape.mockRestore();
      error.mockRestore();
      list.mockRestore();
    }
  },
);

it("ends the scraper lanes on a file over the read cap and names saveTo", async () => {
  const list = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockResolvedValue([]);
  const fixture: typeof fetch = Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      if (url.hostname === "publisher.scrappey.com") {
        return hanging(init?.signal);
      }
      return url.pathname === "/robots.txt"
        ? new Response("", { status: 404 })
        : new Response("%PDF-1.7", {
            headers: {
              "content-type": "application/pdf",
              "content-length": "13897065",
            },
          });
    },
    { preconnect: fetch.preconnect },
  );
  try {
    const result = await service.fetchUrl(
      `https://cap-${crypto.randomUUID()}.test/large.pdf`,
      fixture,
    );
    expect(result).toMatchObject({
      ok: false,
      directOnlyReason: "file-over-read-cap",
      directLane: { outcome: "too-large", bodyBytes: 13897065 },
    });
  } finally {
    list.mockRestore();
  }
});
