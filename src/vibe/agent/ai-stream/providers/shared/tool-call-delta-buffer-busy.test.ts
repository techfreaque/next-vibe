import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { fingerprintFromEvidence } from "next-vibe/logger/fingerprint-evidence";
import { createEndpointLogger } from "next-vibe/logger/server";

import { withBufferedToolCalls } from "./tool-call-delta-buffer";

it("keeps the original and recovery receipts on a grouped NanoGPT busy frame", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = mock<typeof logger.error>();
  const unavailable = new Response(
    'data: {"error":{"message":"Service temporarily unavailable. Please try again later."}}\n\n',
    {
      headers: {
        "content-type": "text/event-stream",
        "x-request-id": "req-busy-fixture",
      },
    },
  );
  const recovery = new Response(
    'data: {"choices":[{"index":0,"delta":{"content":"Recovered"}}]}\n\n' +
      'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n' +
      "data: [DONE]\n\n",
    {
      headers: {
        "content-type": "text/event-stream",
        "x-request-id": "req-recovery-fixture",
      },
    },
  );
  const result = await withBufferedToolCalls(unavailable, {
    provider: "NanoGPT",
    providerModel: "fixture-model",
    logger: { ...logger, error },
    failover: {
      route: "aimlapi:fixture-model",
      start: async () => recovery,
    },
  }).text();

  expect(result).toContain("Recovered");
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] Upstream reported busy mid-stream",
    expect.objectContaining({
      occurrenceEvidence: {
        model: "fixture-model",
        providerRequestId: "req-busy-fixture",
        replacementRequestId: "req-recovery-fixture",
        replacementFinish: "stop",
        recovered: true,
      },
    }),
  );
});

it("groups uncoded NanoGPT busy frames across models without merging a named upstream failure", () => {
  const message = "[NanoGPT] Upstream reported busy mid-stream";
  const sample = {
    upstreamFailureKind: "upstream-busy",
    upstreamReason: "errors.providerBusy",
    model: "fixture-first-model",
    providerRequestId: "req-fixture-first",
    recovered: false,
  };
  const group = fingerprintFromEvidence("error", null, message, [sample]);
  expect(group).toBeDefined();
  expect(
    fingerprintFromEvidence("error", null, message, [
      {
        ...sample,
        model: "fixture-second-model",
        providerRequestId: "req-fixture-second",
        recovered: true,
      },
    ]),
  ).toBe(group);
  for (const knownCause of [
    { host: "fixture-upstream" },
    { responseHost: "fixture-upstream" },
    { upstreamStatus: 429 },
    { upstreamErrorCode: "model_overloaded" },
    { upstreamFailureKind: "upstream-timeout" },
  ]) {
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, ...knownCause },
      ]),
    ).not.toBe(group);
  }
});
