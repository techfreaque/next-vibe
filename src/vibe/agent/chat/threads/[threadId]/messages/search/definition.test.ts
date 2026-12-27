import { expect, test } from "bun:test";
import { parseSearchParams } from "next-vibe/core/route/next-request-parser";

import definition from "./definition";

const { requestSchema } = definition.GET;

test("accepts a scoped search with default or explicit pagination", () => {
  expect(requestSchema.parse({ query: "fixture" })).toEqual({
    query: "fixture",
  });
  const query = parseSearchParams(
    new URLSearchParams("query=fixture&pagination.page=2&pagination.limit=25"),
    requestSchema,
  );
  expect(requestSchema.parse(query)).toEqual({
    query: "fixture",
    pagination: { page: 2, limit: 25 },
  });
});
