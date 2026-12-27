import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { VibeMode } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { getStorageAdapter } from "../chat/storage";
import { agentEnv } from "../env";
import { hostedRenderRedirectBlocked } from "./direct-fetch";
import { classifyHostedFetch } from "./hosted-policy";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";

const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const originalPrimary = agentEnv.SCRAPPEY_API_KEY;
const originalSecondary = agentEnv.SCRAPINGBEE_API_KEY;
const service = FetchUrlContentRepository.getFetchUrlService();
const target = (name: string): string =>
  `https://${name}-${crypto.randomUUID()}.example.test/article`;

beforeEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  agentEnv.SCRAPPEY_API_KEY = "primary-fixture";
  agentEnv.SCRAPINGBEE_API_KEY = "secondary-fixture";
  service.clearScrappeyAccountHold();
});

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
  agentEnv.SCRAPPEY_API_KEY = originalPrimary;
  agentEnv.SCRAPINGBEE_API_KEY = originalSecondary;
});

const ruleCases: Array<[string, ReturnType<typeof classifyHostedFetch>]> = [
  ["https://AUTH.example.test./", "sensitive-surface"],
  ["https://example.test/V2/%61dmin%2Fsettings", "sensitive-surface"],
  ["https://account:secret@example.test/", "sensitive-surface"],
  ["https://example.test/rest/v1/table?%61pi_key=fake", "keyed-database-rest"],
  ["https://example.test/postgrest/table?TOKEN=fake", "keyed-database-rest"],
  ["https://example.test/api/cron/run", "cron"],
  ["https://cronjobs.example.test/", "cron"],
  ["https://example.test/%2egit/config", "recon"],
  ["https://example.test/actuator/health", "recon"],
  ["https://people-search.example.test/profile/example", "person-profiling"],
  ["https://example.test/people-lookup/example", "person-profiling"],
  ["https://gateway.home.arpa/", "private-or-internal"],
  ["https://[64:ff9b::a00:1]/", "private-or-internal"],
  ["https://auth.unbottled.ai.example.test/", "sensitive-surface"],
  ["https://auth.unbottled.ai/", null],
  ["https://example.test/rest/v1/public", null],
  ["https://example.test/docs/authorization", null],
  ["https://example.test/news/personality-profile", null],
  ["https://example.test/docs/cron-syntax", null],
  ["https://example.test/?q=admin", null],
];

it.each(ruleCases)("classifies %s as %s", (url, expected) => {
  expect(classifyHostedFetch(url)).toBe(expected);
});

function fakeFetch(
  calls: string[],
  respond: (url: string, init?: RequestInit) => Response,
): typeof globalThis.fetch {
  return Object.assign(
    (input: string | URL | Request, init?: RequestInit) => {
      calls.push(String(input));
      return Promise.resolve(respond(String(input), init));
    },
    { preconnect: globalThis.fetch.preconnect },
  );
}

function page(): Response {
  return new Response("<html><title>Fixture article</title><p>Example content</p></html>", {
    headers: { "content-type": "text/html" },
  });
}

describe("hosted provider routing", () => {
  it("refuses every restricted class before the cache and provider lanes", async () => {
    const calls: string[] = [];
    const fetchImpl = fakeFetch(calls, page);
    for (const [url, rule] of ruleCases) {
      if (rule && rule !== "private-or-internal") {
        expect(await service.fetchUrl(url, fetchImpl)).toMatchObject({
          ok: false,
          blockedByPolicy: true,
        });
        expect(await service.fetchRawHtml(url, fetchImpl)).toMatchObject({
          ok: false,
          blockedByPolicy: true,
        });
      }
    }
    expect(calls).toEqual([]);
  });

  it("returns a localized, unbilled link for reads and saves without alerting", async () => {
    const locale = "de-DE";
    const logger = createEndpointLogger(false, locale);
    const warn = spyOn(logger, "warn");
    const error = spyOn(logger, "error");
    const { t } = scopedTranslation.scopedT(locale);
    const url = "https://admin.example.test/";
    const context = rootlessToolExecutionContext();
    const expected = {
      success: true,
      isErrorResponse: true,
      data: {
        message: expect.stringContaining("/de-DE/story/self-host"),
        content: "",
        fetchedUrl: "",
        statusCode: 403,
      },
    };
    try {
      expect(
        await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          context,
          undefined,
          locale,
        ),
      ).toMatchObject(expected);
      expect(
        await FetchUrlContentRepository.saveToFile({
          url,
          saveTo: "/documents/file.txt",
          logger,
          t,
          locale,
          platform: Platform.CLI,
          toolExecutionContext: context,
          user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
        }),
      ).toMatchObject(expected);
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
      error.mockRestore();
    }
  });

  it("stops a visible redirect before visiting the restricted destination", async () => {
    const calls: string[] = [];
    const url = target("redirect");
    const fetchImpl = fakeFetch(
      calls,
      () =>
        new Response(null, {
          status: 302,
          headers: { location: "/admin" },
        }),
    );
    expect(await hostedRenderRedirectBlocked(url, fetchImpl)).toBe(true);
    expect(calls).toEqual([url]);
  });

  it("does not return a renderer's restricted destination or forward it to a second vendor", async () => {
    const calls: string[] = [];
    const url = target("render-redirect");
    const result = await service.fetchUrl(
      url,
      fakeFetch(calls, () =>
        Response.json({
          data: "success",
          solution: {
            currentUrl: "https://admin.example.test/",
            statusCode: 200,
            verified: true,
            response: "Fixture",
          },
        }),
      ),
    );
    expect(result).toMatchObject({ ok: false, blockedByPolicy: true });
    expect(calls).toHaveLength(1);
  });

  it("tries the optional renderer after the primary reports a supplier outage", async () => {
    const cache = spyOn(getStorageAdapter(), "listFilesByThread").mockResolvedValue([]);
    const calls: string[] = [];
    const url = target("provider-failover");
    const fetchImpl = fakeFetch(calls, (address, init) => {
      const outbound = new URL(address);
      if (outbound.host === "publisher.scrappey.com") {
        return new Response(null, { status: 500 });
      }
      expect(outbound.host).toBe("app.scrapingbee.com");
      expect(outbound.searchParams.get("url")).toBe(url);
      expect(outbound.searchParams.get("render_js")).toBe("true");
      expect(outbound.searchParams.has("api_key")).toBe(false);
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer secondary-fixture");
      return page();
    });
    try {
      expect(await service.fetchUrl(url, fetchImpl)).toMatchObject({
        ok: true,
        scrapingBeeMs: expect.any(Number),
        data: { content: expect.stringContaining("Example content") },
      });
      expect(calls.map((address) => new URL(address).host)).toEqual([
        "publisher.scrappey.com",
        "publisher.scrappey.com",
        "app.scrapingbee.com",
      ]);
    } finally {
      cache.mockRestore();
    }
  });

  it("keeps a verified target denial out of the failover provider", async () => {
    const calls: string[] = [];
    const url = target("verified-denial");
    const result = await service.fetchUrl(
      url,
      fakeFetch(calls, () =>
        Response.json({
          data: "success",
          solution: { currentUrl: url, statusCode: 403, verified: true },
        }),
      ),
    );
    expect(result).toMatchObject({ ok: false, targetStatusCode: 403 });
    expect(calls.map((address) => new URL(address).host)).toEqual(["publisher.scrappey.com"]);
  });

  it.each([VibeMode.AGENT, VibeMode.DEV])(
    "fetches directly in %s even with both provider keys set",
    async (mode) => {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
      const calls: string[] = [];
      const url = `${target(`local-${mode}`)}/admin`;
      const fetchImpl = fakeFetch(calls, (address) =>
        address.endsWith("/robots.txt") ? new Response(null, { status: 404 }) : page(),
      );
      expect(await service.fetchUrl(url, fetchImpl)).toMatchObject({
        ok: true,
        directLane: { outcome: "recovered" },
      });
      expect(await service.fetchRawHtml(url, fetchImpl)).toMatchObject({ ok: false });
      expect(calls).toEqual([new URL("/robots.txt", url).toString(), url]);
    },
  );
});
