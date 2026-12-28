import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { fingerprintFromEvidence } from "next-vibe/logger/fingerprint-evidence";
import { createEndpointLogger } from "next-vibe/logger/server";

import { withBufferedToolCalls } from "./tool-call-delta-buffer";

it.each([
  {
    kind: "upstream-busy",
    errorMessage: "Service temporarily unavailable. Please try again later.",
  },
  { kind: "upstream-timeout", errorMessage: "Upstream provider timed out." },
])("keeps the original and recovery receipts on a grouped NanoGPT $kind frame", async ({ kind, errorMessage }) => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = mock<typeof logger.error>();
  const unavailable = new Response(
    `data: ${JSON.stringify({ error: { message: errorMessage } })}\n\n`,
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
      upstreamFailureKind: kind,
      occurrenceEvidence: expect.objectContaining({
        model: "fixture-model",
        providerRequestId: "req-busy-fixture",
        providerAttempt: 1,
        answerChars: 0,
        reasoningChars: 0,
        toolInputEvents: 0,
        upstreamFailureKind: kind,
        replacementRequestId: "req-recovery-fixture",
        replacementElapsedMs: expect.any(Number),
        replacementAnswerChars: "Recovered".length,
        replacementFinish: "stop",
        replacementTerminal: "completed",
        recovered: true,
      }),
    }),
  );
});

it.each(["upstream-busy", "upstream-timeout"])(
  "groups uncoded NanoGPT %s across models without merging another failure kind",
  (kind) => {
  const message = "[NanoGPT] Upstream reported busy mid-stream";
  const sample = {
    upstreamFailureKind: kind,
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
    { upstreamFailureKind: kind === "upstream-busy" ? "upstream-timeout" : "upstream-busy" },
  ]) {
    expect(
      fingerprintFromEvidence("error", null, message, [
        { ...sample, ...knownCause },
      ]),
    ).not.toBe(group);
  }
  },
);
