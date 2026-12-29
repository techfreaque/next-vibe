import { describe, expect, it } from "vitest";

import { localWhopCheckoutPath, whopSandboxCheckoutUrl } from "./urls";

describe("local Whop checkout navigation", () => {
  it("keeps the local app open for the exact sandbox checkout", () => {
    expect(localWhopCheckoutPath(
      "http://localhost:3000/de-DE/subscription/buy",
      whopSandboxCheckoutUrl("ch_test"),
      "de-DE",
    )).toBe("/de-DE/subscription/overview?whop_checkout=ch_test");
  });

  it("preserves ordinary redirects for nonlocal apps and other payment providers", () => {
    expect(localWhopCheckoutPath(
      "https://app.example.com/en-US/subscription/buy",
      whopSandboxCheckoutUrl("ch_test"),
      "en-US",
    )).toBeNull();
    expect(localWhopCheckoutPath(
      "http://127.0.0.1:3000/en-US/subscription/buy",
      "https://whop.com/checkout/ch_test/",
      "en-US",
    )).toBeNull();
    expect(localWhopCheckoutPath(
      "http://localhost:3000/en-US/subscription/buy",
      "https://sandbox.whop.com.example.com/checkout/ch_test/",
      "en-US",
    )).toBeNull();
  });
});
