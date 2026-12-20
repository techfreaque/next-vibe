import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("groups provider connection resets across models sharing the same host", () => {
  const message = "[NanoGPT] Upstream response body read failed";
  const sample = {
    model: "openuncensored/deepseek-v4.1-flash-1214-uncensored",
    host: null,
    upstreamFailureKind: "body-terminated",
    errorName: "TypeError",
    providerRequestId: "req-first",
    streamFailureEvidence: {
      nativeErrorCode: "ECONNRESET",
      upstreamAborted: false,
      transportSignalAborted: false,
    },
  };
  const fingerprint = fingerprintFromEvidence("error", null, message, [sample]);
  expect(fingerprint).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        model: "phala/glm-5.3-uncensored",
        providerRequestId: "req-second",
      },
    ]),
  ).toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      { ...sample, host: "other.example" },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        streamFailureEvidence: {
          ...sample.streamFailureEvidence,
          transportSignalAborted: true,
        },
      },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        streamFailureEvidence: {
          ...sample.streamFailureEvidence,
          nativeErrorCode: "ETIMEDOUT",
        },
      },
    ]),
  ).not.toBe(fingerprint);
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[OpenUncensored] Upstream response body read failed",
      [sample],
    ),
  ).not.toBe(fingerprint);
});
