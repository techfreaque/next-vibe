import { describe, expect, it } from "bun:test";

import { MESSAGE_GIVEN_BACK } from "./constants";
import { classifyLeadNetwork, isNetworkFailureReport } from "./lead-network";

describe("lead network evidence", () => {
  it("flags a lead whose every request came from another network", () => {
    // Prod 2026-11-30, lead 76ae4340: created TN, visit PK, onboarding BD
    expect(
      classifyLeadNetwork({
        leadIp: "197.6.53.76",
        uploaderIp: "103.4.117.20",
        recentEngagementIps: ["36.255.42.99", "39.34.152.237"],
      }),
    ).toEqual({
      leadNetworkPattern: "per-request-rotation",
      recentEngagementCount: 2,
      recentEngagementNetworkCount: 2,
    });
  });

  it("keeps a person who changed networks apart from rotation", () => {
    // Wi-Fi -> mobile: the uploader matches a recent request's network
    expect(
      classifyLeadNetwork({
        leadIp: "84.115.10.20",
        uploaderIp: "10.20.30.40",
        recentEngagementIps: ["84.115.10.21", "10.20.30.41"],
      }).leadNetworkPattern,
    ).toBe("changed");
    // Same /24 as the lead's first address
    expect(
      classifyLeadNetwork({
        leadIp: "84.115.10.20",
        uploaderIp: "84.115.10.99",
        recentEngagementIps: ["84.115.10.21"],
      }).leadNetworkPattern,
    ).toBe("stable");
    expect(
      classifyLeadNetwork({
        leadIp: null,
        uploaderIp: "84.115.10.99",
        recentEngagementIps: [],
      }).leadNetworkPattern,
    ).toBe("unknown");
  });

  it("only looks up network evidence for transport-loss reports", () => {
    expect(isNetworkFailureReport("Endpoint transport failed: POST request")).toBe(
      true,
    );
    expect(
      isNetworkFailureReport("Endpoint transport failed: leads/tracking/POST"),
    ).toBe(true);
    expect(isNetworkFailureReport("Onboarding tracking write unconfirmed")).toBe(
      true,
    );
    expect(isNetworkFailureReport(MESSAGE_GIVEN_BACK)).toBe(true);
    expect(isNetworkFailureReport("Uncaught error")).toBe(false);
  });
});
