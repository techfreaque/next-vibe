import { describe, expect, it } from "bun:test";

import { routerStateRequestEvidence } from "./router-state-request-evidence";

describe("routerStateRequestEvidence", () => {
  it("records the router request shape without retaining its content", () => {
    const header = "%5Bsample-router-state";
    expect(
      routerStateRequestEvidence(
        "The router state header was sent but could not be parsed.",
        {
          "next-router-state-tree": header,
          rsc: "1",
          "next-router-segment-prefetch": "sample-segment",
          "sec-fetch-site": "same-origin",
        },
      ),
    ).toEqual({
      refusal: "unparseable",
      headerShape: "uri-encoded-array",
      headerChars: header.length,
      rsc: true,
      prefetch: true,
      fetchSite: "same-origin",
    });
  });

  it("handles repeated headers and ignores unrelated render errors", () => {
    const headers = {
      "next-router-state-tree": ["sample-router-state", "extra-value"],
      "sec-fetch-site": "unrecognized-value",
    };
    expect(
      routerStateRequestEvidence(
        "Multiple router state headers were sent. This is not allowed.",
        headers,
      ),
    ).toEqual({
      refusal: "multiple-values",
      headerShape: "multiple-values",
      headerChars: null,
      rsc: false,
      prefetch: false,
      fetchSite: null,
    });
    expect(routerStateRequestEvidence("render failed", headers)).toBeUndefined();
  });
});
