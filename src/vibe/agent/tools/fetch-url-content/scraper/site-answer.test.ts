import { expect, it } from "bun:test";

import { scraperFailureKind } from "./site-answer";

it.each([
  ["CODE-0024", "http-500-CODE-0024"],
  ["CODE-0052", "http-500-CODE-0052"],
  ["CODE-0048", "proxy-authentication"],
  ["CODE-0050", "proxy-authentication"],
  ["CODE-0053", "proxy-authentication"],
  ["CODE-0059", "proxy-authentication"],
])("classifies supplier HTTP 500 %s with a provisional 407", (code, kind) => {
  expect(
    scraperFailureKind(
      {
        failureStage: "proxy-status",
        upstreamStatus: 500,
        proxyErrorCode: code,
        targetStatusCode: 407,
        solutionVerified: false,
      },
      false,
    ),
  ).toBe(kind);
});

it("classifies a 407 in a successful supplier response as proxy authentication", () => {
  expect(
    scraperFailureKind(
      {
        failureStage: "proxy-result",
        upstreamStatus: 200,
        targetStatusCode: 407,
        solutionVerified: false,
      },
      false,
    ),
  ).toBe("proxy-authentication");
});

it("classifies the request lane's HTTP 500 when it reported no target status", () => {
  expect(
    scraperFailureKind(
      {
        failureStage: "proxy-status",
        upstreamStatus: 500,
        proxyErrorCode: "CODE-0031",
        solutionVerified: false,
      },
      false,
    ),
  ).toBe("http-500-CODE-0031");
});
