import { expect, it } from "bun:test";

import { noteReadStart, readTimeOf } from "./page-read-time";
import { queryClient } from "./store";

const PAGE_READ_AT = 1_234;

it("uses the page's read time only for data the server rendered", () => {
  queryClient.getQueryCache().build(queryClient, {
    queryKey: ["rendered"],
    initialData: { items: [] },
  });
  expect(readTimeOf("rendered", PAGE_READ_AT)).toEqual({
    readAt: PAGE_READ_AT,
  });
  expect(readTimeOf("rendered", undefined)).toBeUndefined();

  // A chat the browser made up is not in the page's data.
  queryClient.setQueryData(["made-up"], { items: [] });
  expect(readTimeOf("made-up", PAGE_READ_AT)).toBeUndefined();
  expect(readTimeOf("unknown", PAGE_READ_AT)).toBeUndefined();
});

it("uses the start of the browser's own read, not when it landed", () => {
  queryClient.setQueryData(["fetched"], { items: [] });
  const before = Date.now();
  noteReadStart("fetched");
  const time = readTimeOf("fetched", PAGE_READ_AT);
  expect(time && "readStartedAt" in time).toBe(true);
  if (time && "readStartedAt" in time) {
    expect(time.readStartedAt).toBeGreaterThanOrEqual(before);
    expect(time.readStartedAt).toBeLessThanOrEqual(Date.now());
  }
});
