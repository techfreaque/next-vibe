import { expect, it } from "bun:test";

import {
  isRouteFetchFailure,
  isRouteFlightConnectionClosed,
} from "./chunk-reload-policy";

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

it("recognizes the digest-free React Flight close without matching unrelated render errors", () => {
  const message =
    "Minified React error #412; visit https://react.dev/errors/412 for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  expect(isRouteFlightConnectionClosed({ name: "Error", message })).toBe(true);
  expect(
    isRouteFlightConnectionClosed({ name: "Error", message, digest: "123" }),
  ).toBe(false);
  expect(
    isRouteFlightConnectionClosed({ name: "Error", message: "Connection closed." }),
  ).toBe(false);
  expect(
    isRouteFlightConnectionClosed({
      name: "Error",
      message: message.replaceAll("412", "418"),
    }),
  ).toBe(false);
});
