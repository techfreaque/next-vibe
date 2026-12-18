import { describe, expect, it } from "bun:test";

import { isOfflineUnsentWrite } from "./call-api";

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
