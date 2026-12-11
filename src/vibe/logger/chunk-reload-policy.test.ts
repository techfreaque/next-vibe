import { expect, it } from "bun:test";

import { isRouteFetchFailure } from "./chunk-reload-policy";

it.each([
  "Load failed",
  "Failed to fetch",
  "Error in input stream",
  "NetworkError when attempting to fetch resource.",
  "network error",
])("treats a bare %s TypeError as a lost route fetch", (message) => {
  expect(isRouteFetchFailure({ name: "TypeError", message })).toBe(true);
});

it("keeps server errors, other types and longer messages as application errors", () => {
  expect(
    isRouteFetchFailure({
      name: "TypeError",
      message: "Load failed",
      digest: "123",
    }),
  ).toBe(false);
  expect(isRouteFetchFailure({ name: "Error", message: "Load failed" })).toBe(
    false,
  );
  expect(
    isRouteFetchFailure({
      name: "TypeError",
      message: "Cannot read properties of undefined (reading 'Load failed')",
    }),
  ).toBe(false);
});
