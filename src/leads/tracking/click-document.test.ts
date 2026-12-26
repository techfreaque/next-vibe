import { describe, expect, it } from "vitest";

import { canFollowClickOnServer } from "./click-document";

const LEAD = "0d5c4a7e-6a41-4c0e-9a7b-6d3f0b7c1a11";
const navigation = {
  "sec-fetch-mode": "navigate",
  "sec-fetch-dest": "document",
};

describe("canFollowClickOnServer", () => {
  it("follows a link that records nothing for every client", () => {
    expect(canFollowClickOnServer(undefined, new Headers())).toBe(true);
  });

  it("follows a mail click a browser navigated to", () => {
    expect(canFollowClickOnServer(LEAD, new Headers(navigation))).toBe(true);
  });

  it("leaves a mail link fetched without a browser navigation to the page", () => {
    expect(canFollowClickOnServer(LEAD, new Headers())).toBe(false);
    expect(
      canFollowClickOnServer(
        LEAD,
        new Headers({ "sec-fetch-mode": "cors", "sec-fetch-dest": "empty" }),
      ),
    ).toBe(false);
  });

  it("does not record a click for a prefetched page", () => {
    expect(
      canFollowClickOnServer(
        LEAD,
        new Headers({ ...navigation, "sec-purpose": "prefetch;prerender" }),
      ),
    ).toBe(false);
  });
});
