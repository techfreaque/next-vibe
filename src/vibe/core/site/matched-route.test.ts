import { expect, it } from "bun:test";

import { matchedRoute } from "./matched-route";

it("names the route behind an address and nothing for an invented one", () => {
  expect(matchedRoute("/en-US/user/support/T-42")).toBe(
    "/user/support/[ticketId]",
  );
  expect(matchedRoute("/de-DE/user/login")).toBe("/user/login");
  expect(matchedRoute("/sitemap.xml")).toBe("/sitemap.xml");
  expect(matchedRoute("/api/en-US/analytics/api-reliability")).toBe(
    "/api/analytics/api-reliability",
  );
  for (const invented of [
    "/_next/static/chunks/x/'/%22",
    "/en-US/user/login/'/%22",
    "/api/en-US/x/'/%22",
    "/x/'/%22",
  ]) {
    expect(matchedRoute(invented)).toBeNull();
  }
});
