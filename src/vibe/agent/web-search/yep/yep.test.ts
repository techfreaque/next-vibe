/**
 * Yep adapter unit tests: request building + response parsing.
 * fetch is mocked, no real calls are made.
 */

import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { describe, expect, it } from "vitest";

import { scopedTranslation } from "./i18n";
import { YepSearchRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

function fakeFetch(
  body: object,
  init: { ok?: boolean; status?: number } = {},
): {
  impl: typeof globalThis.fetch;
  calls: { url: string; init: RequestInit | undefined }[];
} {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const impl = ((url: string | URL | Request, reqInit?: RequestInit) => {
    calls.push({ url: String(url), init: reqInit });
    return Promise.resolve(
      new Response(JSON.stringify(body), {
        status: init.status ?? 200,
      }),
    );
  }) as typeof globalThis.fetch;
  return { impl, calls };
}

describe("Yep request building", () => {
  it("builds a limit + select body without any adult filter", () => {
    const body = YepSearchRepository.buildRequestBody("bun runtime", {
      maxResults: 4,
    });
    expect(body.query).toBe("bun runtime");
    expect(body.limit).toBe(4);
    expect(body.select).toContain("highlights");
    expect(body.filter).toBeUndefined();
  });

  it("maps freshness to a publish_time filter", () => {
    const body = YepSearchRepository.buildRequestBody(
      "q",
      { freshness: "past_week" },
      new Date("2026-11-28T12:00:00Z"),
    );
    expect(body.filter).toBe('@publish_time >= "2026-11-21"');
  });

  it("POSTs JSON with a bearer token", async () => {
    const { impl, calls } = fakeFetch({ results: [] });
    await YepSearchRepository.fetchResults(
      "q",
      { maxResults: 2 },
      "secret",
      logger,
      t,
      impl,
    );
    expect(calls[0]?.url).toBe("https://platform.yep.com/api/v1/search");
    expect(calls[0]?.init?.method).toBe("POST");
    expect(JSON.stringify(calls[0]?.init?.headers)).toContain("Bearer secret");
  });
});

describe("Yep response parsing", () => {
  it("normalizes fields, falls back to highlights, skips null urls", async () => {
    const { impl } = fakeFetch({
      results: [
        {
          rank: 1,
          fields: {
            url: "https://a.example/",
            title: "A",
            description: "desc",
            publish_time: "2026-11-01",
            site_name: "Site",
          },
        },
        {
          rank: 2,
          fields: {
            url: "https://b.example/",
            title: null,
            description: null,
            highlights: ["one", "two"],
          },
        },
        { rank: 3, fields: { url: null } },
      ],
    });
    const result = await YepSearchRepository.fetchResults(
      "q",
      {},
      "k",
      logger,
      t,
      impl,
    );
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.results).toEqual([
      {
        title: "A",
        url: "https://a.example/",
        snippet: "desc",
        age: "2026-11-01",
        source: "Site",
      },
      {
        title: "https://b.example/",
        url: "https://b.example/",
        snippet: "one ... two",
        age: undefined,
        source: undefined,
      },
    ]);
  });

  it("fails on HTTP 402", async () => {
    const { impl } = fakeFetch({}, { status: 402 });
    const result = await YepSearchRepository.fetchResults(
      "q",
      {},
      "k",
      logger,
      t,
      impl,
    );
    expect(result.success).toBe(false);
  });
});
