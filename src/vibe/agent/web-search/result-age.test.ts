import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { BraveSearchRepository } from "./brave/repository";
import definitions from "./definition";
import { SearchProvider } from "./enum";
import { MojeekSearchRepository } from "./mojeek/repository";
import { YepSearchRepository } from "./yep/repository";

describe("web search provider result ages", () => {
  it("uses Brave's page age fallback and keeps news with no usable age", () => {
    const warn = mock();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const result = {
      title: "Result",
      url: "https://example.com/",
      description: "Snippet",
    };
    const results = BraveSearchRepository.parseResults(
      {
        query: { original: "fixture" },
        web: { results: [{ ...result, age: false, page_age: "2026-11-01" }] },
        news: { results: [{ ...result, age: true, source: "Example" }] },
      },
      logger,
      true,
    );

    expect(results.map(({ age }) => age)).toEqual(["2026-11-01", undefined]);
    expect(
      definitions.GET.responseSchema.safeParse({
        usedProvider: SearchProvider.BRAVE,
        results,
      }).success,
    ).toBe(true);
    // `false` means "no age"; only the unexpected `true` is reported
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "Web search provider returned an invalid result age",
      {
        provider: SearchProvider.BRAVE,
        field: "age",
        receivedType: "boolean",
        received: "true",
      },
    );
  });

  it("keeps Mojeek results when one optional date has the wrong type", () => {
    const warn = mock();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const results = MojeekSearchRepository.parseResults(
      {
        response: {
          results: [
            { url: "https://a.example/", date: "Tue Jul 10 2007" },
            { url: "https://b.example/", date: false },
          ],
        },
      },
      logger,
    );

    expect(results.map(({ age }) => age)).toEqual([
      "Tue Jul 10 2007",
      undefined,
    ]);
    expect(
      definitions.GET.responseSchema.safeParse({
        usedProvider: SearchProvider.MOJEEK,
        results,
      }).success,
    ).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps Yep results with a missing or malformed publication date", () => {
    const warn = mock();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const results = YepSearchRepository.parseResults(
      {
        results: [
          { fields: { url: "https://a.example/", publish_time: false } },
          { fields: { url: "https://b.example/", publish_time: null } },
        ],
      },
      logger,
    );

    expect(results.map(({ age }) => age)).toEqual([undefined, undefined]);
    expect(
      definitions.GET.responseSchema.safeParse({
        usedProvider: SearchProvider.YEP,
        results,
      }).success,
    ).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it("drops blank and numeric ages, reporting only the unexpected shape", () => {
    const warn = mock();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const results = YepSearchRepository.parseResults(
      {
        results: [
          { fields: { url: "https://a.example/", publish_time: "  " } },
          { fields: { url: "https://b.example/", publish_time: 1764400000 } },
          { fields: { url: "https://c.example/", publish_time: " 3 days ago " } },
        ],
      },
      logger,
    );

    expect(results.map(({ age }) => age)).toEqual([
      undefined,
      undefined,
      "3 days ago",
    ]);
    expect(
      definitions.GET.responseSchema.safeParse({
        usedProvider: SearchProvider.YEP,
        results,
      }).success,
    ).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "Web search provider returned an invalid result age",
      {
        provider: SearchProvider.YEP,
        field: "publish_time",
        receivedType: "number",
        received: "1764400000",
      },
    );
  });
});
