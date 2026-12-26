/**
 * Mojeek adapter unit tests: request building + response parsing.
 * fetch is mocked, no real calls are made.
 */

import "server-only";

import { describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JsonValue } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";
import { MojeekSearchRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

function fakeFetch(
  body: JsonValue,
  init: { status?: number } = {},
): {
  impl: typeof globalThis.fetch;
  calls: { url: string; init: RequestInit | undefined }[];
} {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const impl = Object.assign(
    async (url: string | URL | Request, reqInit?: RequestInit) => {
      calls.push({ url: String(url), init: reqInit });
      return Response.json(body, {
        status: init.status ?? 200,
      });
    },
    { preconnect: globalThis.fetch.preconnect },
  );
  return { impl, calls };
}

describe("Mojeek request building", () => {
  it("sends safe=0 (safe search off), json format and the key", () => {
    const url = new URL(
      MojeekSearchRepository.buildRequestUrl(
        "bun runtime",
        { maxResults: 3 },
        "k",
      ),
    );
    expect(url.origin + url.pathname).toBe("https://www.mojeek.com/search");
    expect(url.searchParams.get("q")).toBe("bun runtime");
    expect(url.searchParams.get("api_key")).toBe("k");
    expect(url.searchParams.get("fmt")).toBe("json");
    expect(url.searchParams.get("safe")).toBe("0");
    expect(url.searchParams.get("t")).toBe("3");
    expect(url.searchParams.has("since")).toBe(false);
  });

  it("maps freshness to since", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const day = new URL(
      MojeekSearchRepository.buildRequestUrl(
        "q",
        { freshness: "past_day" },
        "k",
        now,
      ),
    );
    expect(day.searchParams.get("since")).toBe("day");
    const week = new URL(
      MojeekSearchRepository.buildRequestUrl(
        "q",
        { freshness: "past_week" },
        "k",
        now,
      ),
    );
    expect(week.searchParams.get("since")).toBe("20261121");
  });
});

describe("Mojeek response parsing", () => {
  it("normalizes results and skips entries without url", async () => {
    const { impl, calls } = fakeFetch({
      response: {
        status: "OK",
        results: [
          {
            url: "https://a.example/",
            title: "<b>A</b> title",
            desc: "x  y",
            date: "Tue Jul 10 2007",
          },
          { title: "no url" },
        ],
      },
    });
    const result = await MojeekSearchRepository.fetchResults(
      "q",
      {},
      "k",
      logger,
      t,
      impl,
    );
    expect(calls).toHaveLength(1);
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.results).toEqual([
      {
        title: "A title",
        url: "https://a.example/",
        snippet: "x y",
        age: "Tue Jul 10 2007",
      },
    ]);
  });

  it("fails on a non-OK status field", async () => {
    const { impl } = fakeFetch({
      response: { status: "ERROR: Daily Limit Reached." },
    });
    const result = await MojeekSearchRepository.fetchResults(
      "q",
      {},
      "k",
      logger,
      t,
      impl,
    );
    expect(result.success).toBe(false);
  });

  it("fails on HTTP errors", async () => {
    const { impl } = fakeFetch({}, { status: 403 });
    const result = await MojeekSearchRepository.fetchResults(
      "q",
      {},
      "k",
      logger,
      t,
      impl,
    );
    expect(result.success).toBe(false);
  });

  it("distinguishes an interrupted response body from the request deadline", async () => {
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    const impl = Object.assign(
      async () => {
        const response = Response.json({});
        spyOn(response, "json").mockRejectedValue(
          new DOMException("Aborted", "AbortError"),
        );
        return response;
      },
      { preconnect: globalThis.fetch.preconnect },
    );
    try {
      const result = await MojeekSearchRepository.fetchResults(
        "q",
        {},
        "k",
        logger,
        t,
        impl,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.message).toBe(t("get.errors.searchFailed.title"));
      }
      expect(logError).toHaveBeenCalledWith(
        "Mojeek Search fetch error",
        expect.objectContaining({
          stage: "read-response",
          status: 200,
          requestDeadlineExpired: false,
          errorName: "AbortError",
        }),
      );
    } finally {
      logError.mockRestore();
    }
  });
});
