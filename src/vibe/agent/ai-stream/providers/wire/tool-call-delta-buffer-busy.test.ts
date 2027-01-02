import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { fingerprintFromEvidence } from "next-vibe/logger/fingerprint-evidence";
import { createEndpointLogger } from "next-vibe/logger/server";

import { withBufferedToolCalls } from "./tool-call-delta-buffer";

it("takes the alternate after the first unavailable frame with a partial answer and tool call", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = mock<typeof logger.error>();
  const partial = { choices: [{ index: 0, delta: { content: "Partial" } }] };
  const tool = {
    choices: [{
      index: 0,
      delta: { tool_calls: [{
        index: 0,
        id: "incomplete",
        type: "function",
        function: { name: "lookup", arguments: "{" },
      }] },
    }],
  };
  const failed = {
    error: { message: "The model failed to generate a response. Please try again." },
    usage: { prompt_tokens: 31_104, completion_tokens: 42, total_tokens: 31_146 },
  };
  const resend = mock(async () => new Response(null, { status: 503 }));
  const start = mock(async () => new Response(
    'data: {"choices":[{"index":0,"delta":{"content":"Recovered"}}]}\n\n' +
    'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n' +
    "data: [DONE]\n\n",
    { headers: { "content-type": "text/event-stream" } },
  ));
  const original = new Response(
    [partial, tool, failed].map((frame) => `data: ${JSON.stringify(frame)}\n\n`).join(""),
    { headers: { "content-type": "text/event-stream" } },
  );
  const output = await withBufferedToolCalls(original, {
    provider: "NanoGPT",
    providerModel: "fixture-model",
    logger: { ...logger, error },
    retry: { resend, replaceVisible: true },
    failover: { route: "openuncensored:fixture-model", start },
  }).text();

  expect(resend).not.toHaveBeenCalled();
  expect(start).toHaveBeenCalledTimes(1);
  expect(output).toContain("Recovered");
  expect(output).toContain('"vibe_tool_input_preview":null');
  expect(output).toContain('"unbottled_attempt_replaced"');
  expect(output).not.toContain('"tool_calls":');
  expect(error).toHaveBeenCalledWith(
    "[NanoGPT] Upstream reported busy mid-stream",
    expect.objectContaining({ failingOver: true, retrying: false, recovered: true }),
  );
});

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

// Prod 2027-01-02 19:46 (aYCILHVGDig_DuWn): the SDK retry after a 503
// no_provider_available got HTTP 200 with the same refusal in the stream, which
// read as an unknown error: no resend, no next route, the turn ended.
const noProvider = {
  message: "This model is temporarily busy or unavailable. Please retry shortly.",
  type: "server_error",
  param: null,
  code: "no_provider_available",
};

it.each([
  { shape: "error frame", frame: { error: noProvider } },
  {
    shape: "error finish",
    frame: {
      error: noProvider,
      choices: [{ index: 0, delta: {}, finish_reason: "error" }],
    },
  },
])("asks the same host again, then the next route, on no_provider_available ($shape)", async ({ frame }) => {
  const logger = createEndpointLogger(false, defaultLocale);
  const sse = (body: string): Response =>
    new Response(body, { headers: { "content-type": "text/event-stream" } });
  const busy = (): Response => sse(`data: ${JSON.stringify(frame)}\n\n`);
  const resend = mock(async () => busy());
  const start = mock(async () =>
    sse(
      'data: {"choices":[{"index":0,"delta":{"content":"Recovered"}}]}\n\n' +
        'data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}\n\n' +
        "data: [DONE]\n\n",
    ),
  );
  const output = await withBufferedToolCalls(busy(), {
    provider: "OpenUncensored",
    providerModel: "fixture-model",
    logger: { ...logger, error: mock<typeof logger.error>() },
    retry: { resend, replaceVisible: true },
    failover: { route: "nano-gpt:fixture-model", sameHostFirst: true, start },
  }).text();

  expect(resend).toHaveBeenCalledTimes(1);
  expect(start).toHaveBeenCalledTimes(1);
  expect(output).toContain("Recovered");
});
