import { streamText } from "ai";
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { createOpenUncensored } from "../openuncensored";
import { createPromptEngineeredProvider } from "./openai-compatible-provider";
import { isProviderFailureLogged } from "./provider-failure-receipt";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);

it("keeps the provider edge receipt on the SDK error", async () => {
  const send = mock(
    async () =>
      new Response(
        "<!doctype html><html><title>Attention Required! | Cloudflare</title></html>",
        { status: 403, headers: { "cf-ray": "fixture-edge-ray" } },
      ),
  );
  const error = mock(() => undefined);
  const provider = createPromptEngineeredProvider(
    { ...logger, error },
    Object.assign(send, { preconnect: fetch.preconnect }),
    {
      label: "FreedomGPT",
      provider: "freedomgpt",
      apiKey: "fixture",
      logTag: "fixture",
      url: () => "https://provider.invalid/chat/completions",
      waitForUsage: false,
    },
  );
  const result = streamText({
    model: provider.chat("liberty"),
    prompt: "offline fixture",
  });
  const loggedFailures: boolean[] = [];
  for await (const part of result.fullStream) {
    if (part.type === "error") {
      loggedFailures.push(
        part.error instanceof Error && isProviderFailureLogged(part.error),
      );
    }
  }

  expect(loggedFailures).toEqual([true]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "[FreedomGPT] API Error",
    expect.objectContaining({
      status: 403,
      upstreamResponseKind: "html",
      cfRay: "fixture-edge-ray",
    }),
  );
});

it("records a rejected alternate once without waiting for an SDK retry", async () => {
  const send = mock(
    async () =>
      new Response(null, {
        status: 500,
        headers: { "x-request-id": "ou_failover_fixture" },
      }),
  );
  const error = mock<typeof logger.error>(() => undefined);
  const info = mock<typeof logger.info>(() => undefined);
  const reporter = { ...logger, error, info };
  const alternate = createOpenUncensored(
    reporter,
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const original = new Response(
    'data: {"error":{"code":"malformed_tool_call"}}\n\n',
    { headers: { "content-type": "text/event-stream" } },
  );
  const result = await withBufferedToolCalls(original, {
    provider: "NanoGPT",
    logger: reporter,
    failover: {
      route: "openuncensored:fixture",
      start: () =>
        alternate.chatCompletionRequest(
          "fixture",
          JSON.stringify({ model: "fixture", messages: [], stream: true }),
          undefined,
        ),
    },
  }).text();

  expect(result).toContain("malformed_tool_call");
  expect(send).toHaveBeenCalledTimes(1);
  const receipts = error.mock.calls.filter(
    ([message]) => message === "[OpenUncensored] API Error",
  );
  expect(receipts).toHaveLength(1);
  expect(receipts[0]?.[1]).toMatchObject({
    status: 500,
    recovered: false,
    providerStepEvidence: {
      attemptKind: "route-failover",
      providerRequestId: "ou_failover_fixture",
    },
    retryEvidence: { ending: "not-retried" },
  });
  expect(error.mock.calls.map(([message]) => message)).not.toContain(
    "[NanoGPT] Route failover could not start",
  );
  expect(
    info.mock.calls.find(
      ([message]) =>
        message ===
        "[NanoGPT] Alternate provider recorded failed failover start",
    )?.[1],
  ).toMatchObject({ status: 500, stallKind: "malformed-tool-call" });
});
