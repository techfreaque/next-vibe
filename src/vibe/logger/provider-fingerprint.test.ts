import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

it("groups failed stream retries by provider and response status", () => {
  const primary = fingerprintFromEvidence(
    "error",
    null,
    "[NanoGPT] Mid-stream retry could not start",
    [
      {
        status: 503,
        model: "fixture-a",
        streamFailureEvidence: { retryRequestId: "first" },
      },
    ],
  );
  expect(primary).toBeDefined();
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[NanoGPT] Mid-stream retry could not start",
      [
        {
          status: 503,
          model: "fixture-b",
          streamFailureEvidence: { retryRequestId: "second" },
        },
      ],
    ),
  ).toBe(primary);
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[NanoGPT] Mid-stream retry could not start",
      [{ status: 502, model: "fixture-b" }],
    ),
  ).not.toBe(primary);
  expect(
    fingerprintFromEvidence(
      "error",
      null,
      "[OpenUncensored] Mid-stream retry could not start",
      [{ status: 503, model: "fixture-a" }],
    ),
  ).not.toBe(primary);
});

const edgeDenialFingerprint = (
  label: string,
  model: string,
  cfRay: string,
  kind: string,
): string | undefined =>
  fingerprintFromEvidence("error", null, `[${label}] API Error`, [
    { model, cfRay, status: 403, upstreamResponseKind: kind },
  ]);

const keycheckFingerprint = (
  model: string,
  code: string,
  providerRequestId: string,
): string | undefined =>
  fingerprintFromEvidence("error", null, "[OpenUncensored] API Error", [
    {
      model,
      status: 429,
      providerStepEvidence: { upstreamErrorCode: code, providerRequestId },
    },
  ]);

const aimlAccessDenial = (
  model: string,
  requestId: string,
  accessDenialDigest: string | undefined,
): string | undefined =>
  fingerprintFromEvidence("error", null, "[AI/ML API] API Error", [
    { model, requestId, status: 403, accessDenialDigest },
  ]);

it("groups provider edge denials without merging API refusals or other providers", () => {
  const key = edgeDenialFingerprint(
    "FreedomGPT",
    "liberty",
    "ray-one",
    "edge-html",
  );
  expect(key).toBeDefined();
  expect(edgeDenialFingerprint("FreedomGPT", "other", "ray-two", "html")).toBe(
    key,
  );
  expect(
    edgeDenialFingerprint("FreedomGPT", "liberty", "ray-one", "api"),
  ).not.toBe(key);
  expect(edgeDenialFingerprint("Gab AI", "other", "ray-two", "html")).not.toBe(
    key,
  );
});

it("groups OpenUncensored key verification throttles across serving models", () => {
  const key = keycheckFingerprint(
    "glm-5.3-uncensored",
    "key_lookup_throttled",
    "first",
  );
  expect(key).toBeDefined();
  expect(
    keycheckFingerprint(
      "glm-5.3-flash-uncensored",
      "key_lookup_throttled",
      "second",
    ),
  ).toBe(key);
  expect(
    keycheckFingerprint("glm-5.3-uncensored", "rate_limit", "first"),
  ).not.toBe(key);
});

it("groups AI/ML API access denials with the same provider reason", () => {
  const key = aimlAccessDenial(
    "google/argon",
    "request-one",
    "e9c6c8e3095def8a",
  );
  expect(key).toBeDefined();
  expect(
    aimlAccessDenial("google/neon", "request-two", "e9c6c8e3095def8a"),
  ).toBe(key);
  expect(
    aimlAccessDenial("openai/fixture", "request-three", "e0d446c197e7b29d"),
  ).not.toBe(key);
  expect(
    aimlAccessDenial("google/argon", "request-four", undefined),
  ).toBeUndefined();
});
