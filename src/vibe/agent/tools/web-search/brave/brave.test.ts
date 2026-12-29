import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { SearchProvider } from "../enum";
import { scopedTranslation } from "./i18n";
import { BraveSearchRepository } from "./repository";

it("keeps web and news results with nullable Brave metadata", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const fetchMock = Object.assign(
    async () =>
      Response.json({
        type: "search",
        query: null,
        web: {
          results: [
            {
              title: "Web result",
              url: "https://example.com/web",
              description: null,
              thumbnail: null,
            },
          ],
        },
        news: {
          results: [
            {
              title: "News result",
              url: "https://example.com/news",
              source: null,
              page_age: "2026-12-15",
            },
          ],
        },
      }),
    { preconnect: fetch.preconnect },
  );

  const result = await BraveSearchRepository.fetchResults(
    "search text",
    { includeNews: true },
    "test-key",
    logger,
    t,
    fetchMock,
  );

  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  expect(result.data.results).toEqual([
    {
      title: "Web result",
      url: "https://example.com/web",
      snippet: "",
      age: undefined,
    },
    {
      title: "News result",
      url: "https://example.com/news",
      snippet: "",
      age: "2026-12-15",
      source: undefined,
    },
  ]);
});

it("reports the rejected Brave response fields without logging the query or payload", async () => {
  const error = mock();
  const logger = { ...createEndpointLogger(false, defaultLocale), error };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const fetchMock = Object.assign(
    async () =>
      Response.json(
        { query: { original: { privateValue: "search text" } } },
        { headers: { "x-request-id": "brave-fixture" } },
      ),
    { preconnect: fetch.preconnect },
  );

  const result = await BraveSearchRepository.fetchResults(
    "search text",
    {},
    "test-key",
    logger,
    t,
    fetchMock,
  );

  expect(result.success).toBe(false);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith("Brave Search API invalid response", {
    provider: SearchProvider.BRAVE,
    phases: {
      httpStatus: 200,
      supplierRequestId: "brave-fixture",
      issueCount: 1,
      issues: [{ code: "invalid_type", path: "query.original" }],
    },
  });
});
