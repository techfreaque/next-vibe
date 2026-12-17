import { expect, it } from "bun:test";

import definition, { FeedSortMode } from "./definition";

it("normalizes plain public feed sort modes to the canonical values", () => {
  const { requestSchema } = definition.GET;
  expect(requestSchema.parse({ sortMode: "hot" }).sortMode).toBe(
    FeedSortMode.HOT,
  );
  expect(requestSchema.parse({ sortMode: "top" }).sortMode).toBe(FeedSortMode.TOP);
  expect(requestSchema.parse({ sortMode: "new" }).sortMode).toBe(
    FeedSortMode.NEW,
  );
  expect(requestSchema.parse({ sortMode: "rising" }).sortMode).toBe(
    FeedSortMode.RISING,
  );
  expect(requestSchema.parse({ sortMode: FeedSortMode.RISING }).sortMode).toBe(
    FeedSortMode.RISING,
  );
  expect(requestSchema.parse({}).sortMode).toBe(FeedSortMode.HOT);
  expect(requestSchema.safeParse({ sortMode: "old" }).success).toBe(false);
});

it("rejects fractional pagination before building a public feed query", () => {
  const { requestSchema } = definition.GET;
  expect(requestSchema.safeParse({ page: "1.5" }).success).toBe(false);
  expect(requestSchema.safeParse({ limit: "2.5" }).success).toBe(false);
  expect(requestSchema.parse({ page: "2", limit: "3" })).toMatchObject({
    page: 2,
    limit: 3,
  });
  expect(requestSchema.parse({})).toMatchObject({ page: 1, limit: 20 });
});
