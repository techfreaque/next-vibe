import { expect, test } from "bun:test";
import { parseSearchParams } from "next-vibe/core/route/next-request-parser";

import definition from "./definition";

test("accepts a thread search with the default pagination omitted", () => {
  const { requestSchema } = definition.GET;
  const query = parseSearchParams(
    new URLSearchParams("query=fixture&sortBy=date"),
    requestSchema,
  );
  expect(requestSchema.parse(query)).toEqual({
    query: "fixture",
    sortBy: "date",
    includeArchived: false,
  });
});

test("accepts whole pages and rejects fractional database offsets or limits", () => {
  const { requestSchema } = definition.GET;
  expect(
    requestSchema.parse({ query: "fixture", pagination: { page: "2" } })
      .pagination,
  ).toEqual({ page: 2, limit: 20 });
  expect(
    requestSchema.safeParse({ query: "fixture", pagination: { page: "1.5" } })
      .success,
  ).toBe(false);
  expect(
    requestSchema.safeParse({ query: "fixture", pagination: { limit: "2.5" } })
      .success,
  ).toBe(false);
});
