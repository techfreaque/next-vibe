import { expect, it } from "bun:test";

import {
  buildApiRouteTree,
  matchApiRoute,
  matchRegisteredApiRoute,
} from "./registered-api-route";

const tree = buildApiRouteTree([
  ["contact", "POST"],
  ["credits", "GET"],
  ["threads/[threadId]/messages", "GET,POST"],
  ["threads/files/[threadId]/[filename]", "GET"],
  ["docs/[...slug]", "GET"],
  ["skills/[[...path]]", "GET"],
]);

it("matches literal, dynamic and catch-all segments", () => {
  expect(matchApiRoute(tree, ["credits"], "GET")).toEqual({
    kind: "registered",
  });
  expect(matchApiRoute(tree, ["credits"], "HEAD")).toEqual({
    kind: "registered",
  });
  expect(matchApiRoute(tree, ["threads", "abc", "messages"], "POST")).toEqual({
    kind: "registered",
  });
  expect(
    matchApiRoute(tree, ["threads", "files", "abc", "a.png"], "GET"),
  ).toEqual({ kind: "registered" });
  expect(matchApiRoute(tree, ["docs", "a", "b"], "GET")).toEqual({
    kind: "registered",
  });
  expect(matchApiRoute(tree, ["skills"], "GET")).toEqual({
    kind: "registered",
  });
  expect(matchApiRoute(tree, ["skills", "x", "y"], "GET")).toEqual({
    kind: "registered",
  });
});

it("separates unknown paths from unsupported methods", () => {
  expect(matchApiRoute(tree, [], "GET")).toEqual({ kind: "unregistered" });
  expect(matchApiRoute(tree, ["graphql"], "GET")).toEqual({
    kind: "unregistered",
  });
  // A required catch-all needs at least one segment.
  expect(matchApiRoute(tree, ["docs"], "GET")).toEqual({
    kind: "unregistered",
  });
  expect(matchApiRoute(tree, ["threads", "abc", "files"], "GET")).toEqual({
    kind: "unregistered",
  });
  expect(matchApiRoute(tree, ["contact"], "GET")).toEqual({
    kind: "method-not-allowed",
    allow: ["OPTIONS", "POST"],
  });
  expect(matchApiRoute(tree, ["contact"], "OPTIONS")).toEqual({
    kind: "registered",
  });
});

it("knows the generated routes of this app", () => {
  expect(matchRegisteredApiRoute(["credits"], "GET").kind).toBe("registered");
  expect(matchRegisteredApiRoute(["contact"], "POST").kind).toBe("registered");
  expect(matchRegisteredApiRoute(["v1", "chat", "completions"], "POST").kind).toBe(
    "registered",
  );
  expect(matchRegisteredApiRoute(["graphql"], "GET").kind).toBe("unregistered");
});
