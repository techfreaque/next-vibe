import { expect, it } from "bun:test";

import { fingerprintFromEvidence } from "./fingerprint-evidence";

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
