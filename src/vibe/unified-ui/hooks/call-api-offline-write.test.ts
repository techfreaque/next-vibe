import { describe, expect, it } from "bun:test";

import {
  isOfflineUnsentWrite,
  isResponseBuildSkew,
  isUnreadCreditRefusal,
} from "./call-api";

describe("isOfflineUnsentWrite (prod H--Lb9H34NFqWjdB)", () => {
  const offlineUnsent = {
    online: false,
    offlineEventDuringRequest: true,
    preRequestFailure: "single-no-request-start",
  };

  it("counts an offline write that never left the browser and whose retry was refused", () => {
    expect(isOfflineUnsentWrite(offlineUnsent, undefined)).toBe(true);
    expect(
      isOfflineUnsentWrite(offlineUnsent, { outcome: "failed", status: 403 }),
    ).toBe(true);
  });

  it("keeps the error when the write may have reached the server", () => {
    // The request started: the server may have stored it.
    expect(
      isOfflineUnsentWrite(
        { online: false, offlineEventDuringRequest: true },
        undefined,
      ),
    ).toBe(false);
    // The browser never said it was offline.
    expect(
      isOfflineUnsentWrite(
        {
          online: true,
          offlineEventDuringRequest: false,
          preRequestFailure: "single-no-request-start",
        },
        undefined,
      ),
    ).toBe(false);
    // The retry failed on our side or got no answer.
    expect(
      isOfflineUnsentWrite(offlineUnsent, { outcome: "failed", status: 502 }),
    ).toBe(false);
    expect(
      isOfflineUnsentWrite(offlineUnsent, { outcome: "failed", status: null }),
    ).toBe(false);
  });
});

describe("isUnreadCreditRefusal (prod ziG7ios-4XqvwwHH)", () => {
  it("takes a 402 whose body the browser lost as the credit refusal", () => {
    expect(isUnreadCreditRefusal({ phase: "response-body", status: 402 })).toBe(
      true,
    );
  });

  it("keeps lost requests without a 402 status", () => {
    expect(isUnreadCreditRefusal({ phase: "fetch" })).toBe(false);
    expect(isUnreadCreditRefusal({ phase: "response-body", status: 403 })).toBe(
      false,
    );
  });
});

describe("isResponseBuildSkew (prod 81ArtwX5ZHttvtgH)", () => {
  it("names a response from another build than the page as build skew", () => {
    expect(isResponseBuildSkew("8a7356c7dd", "2d813cf2f2")).toBe(true);
  });

  it("keeps schema failures from the same build or without build ids", () => {
    expect(isResponseBuildSkew("8a7356c7dd", "8a7356c7dd")).toBe(false);
    expect(isResponseBuildSkew(null, "2d813cf2f2")).toBe(false);
    expect(isResponseBuildSkew("8a7356c7dd", undefined)).toBe(false);
  });
});
