import { streamText } from "ai";
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import { createAimlApi } from "../aiml-api";
import { createNanoGPT } from "../nano-gpt/nano-gpt";
import { createOpenUncensored } from "../openuncensored/openuncensored";
import {
  clearRouteStalls,
  isRouteStalled,
  recordProviderAccountHold,
} from "../routing/route-stall-breaker";
import { createPromptEngineeredProvider } from "./openai-compatible-provider";
import { isProviderFailureLogged } from "./provider-failure-receipt";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";

const logger = createEndpointLogger(false, defaultLocale);

it("keeps the AI/ML API access decision and request receipt on the SDK failure", async () => {
  const send = mock(async () =>
    Response.json(
      {
        error: {
          name: "ForbiddenException",
          message: "Access to this service is unavailable.",
        },
      },
      { status: 403, headers: { "x-request-id": "aiml-forbidden-fixture" } },
    ),
  );
  const error = mock<typeof logger.error>(() => undefined);
  const provider = createAimlApi(
    { ...logger, error },
    Object.assign(send, { preconnect: fetch.preconnect }),
  );
  const result = streamText({
    model: provider.chat("fixture/model"),
    prompt: "offline fixture",
  });
  const parts = await Array.fromAsync(result.fullStream);
  const failure = parts.find((part) => part.type === "error");
  expect(
    failure?.error instanceof Error && isProviderFailureLogged(failure.error),
  ).toBe(true);
  expect(error.mock.calls[0]?.[1]).toMatchObject({
    status: 403,
    occurrenceEvidence: {
      model: "fixture/model",
      providerRequestId: "aiml-forbidden-fixture",
    },
  });
  expect(send).toHaveBeenCalledTimes(1);
});

it("links a locally replayed NanoGPT account refusal to its existing receipt", async () => {
  recordProviderAccountHold(ApiProvider.NANO_GPT, {
    reason: "insufficient-balance",
    until: Date.now() + 60_000,
    refusal: {
      status: 402,
      statusText: "Payment Required",
      body: JSON.stringify({ error: { message: "Insufficient balance" } }),
      contentType: "application/json",
    },
  });
  const send = mock(async () => new Response(null, { status: 500 }));
  try {
    const provider = createNanoGPT(
      logger,
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    const result = streamText({
      model: provider.chat("fixture"),
      prompt: "offline fixture",
    });
    const parts = await Array.fromAsync(result.fullStream);
    const failure = parts.find((part) => part.type === "error");
    expect(failure?.error).toBeInstanceOf(Error);
    expect(
      failure?.error instanceof Error && isProviderFailureLogged(failure.error),
    ).toBe(true);
    expect(send).not.toHaveBeenCalled();
  } finally {
    clearRouteStalls();
  }
});

it("preserves the NanoGPT model-down receipt on the original and held responses", async () => {
  const send = mock(async () =>
    Response.json(
      {
        error: {
          type: "service_unavailable",
          code: "tee_verification_unavailable",
          message: "Model temporarily unavailable.",
        },
      },
      { status: 503, headers: { "x-request-id": "nano-model-hold-fixture" } },
    ),
  );
  const report = mock<typeof logger.error>(() => undefined);
  try {
    const provider = createNanoGPT(
      { ...logger, error: report },
      Object.assign(send, { preconnect: fetch.preconnect }),
    );
    for (const prompt of ["offline fixture", "offline hold replay"]) {
      const result = streamText({
        model: provider.chat("fixture-tee"),
        prompt,
      });
      const parts = await Array.fromAsync(result.fullStream);
      const failure = parts.find((part) => part.type === "error");
      expect(
        failure?.error instanceof Error &&
          isProviderFailureLogged(failure.error),
      ).toBe(true);
    }
    expect(send).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith(
      "[NanoGPT] Provider reported the model down: route held",
      expect.objectContaining({
        upstreamErrorCode: "tee_verification_unavailable",
      }),
    );
  } finally {
    clearRouteStalls();
  }
});

it("keeps the provider edge receipt on the SDK error", async () => {
  const send = mock(
    async () =>
      new Response(
        "<!doctype html><html><title>Attention Required! | Cloudflare</title></html>",
        { status: 403, headers: { "cf-ray": "0123456789abcdef-FRA" } },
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
      upstreamResponseKind: "edge-html",
      cfRay: "0123456789abcdef-FRA",
      occurrenceEvidence: { cfRay: "0123456789abcdef-FRA", model: "liberty" },
    }),
  );
});

it("applies the existing route hold to repeated key lookup codes regardless of message wording", async () => {
  const providerModel = "fixture-keycheck-code";
  const route = { apiProvider: ApiProvider.OPENUNCENSORED, providerModel };
  const send = mock(async () =>
    Response.json(
      {
        error: {
          code: "key_lookup_throttled",
          message: "Key verification is busy.",
        },
      },
      {
        status: 429,
        headers: {
          "x-request-id": "ou_keycheck_fixture",
          "retry-after-ms": "1",
        },
      },
    ),
  );
  const error = mock<typeof logger.error>(() => undefined);
  const provider = createOpenUncensored(
    { ...logger, error },
    Object.assign(send, { preconnect: fetch.preconnect }),
  );

  expect(isRouteStalled(route)).toBe(false);
  const result = streamText({
    model: provider.chat(providerModel),
    prompt: "offline fixture",
  });
  const failures = await Array.fromAsync(result.fullStream);
  expect(failures.some((part) => part.type === "error")).toBe(true);
  expect(send).toHaveBeenCalledTimes(3);
  expect(isRouteStalled(route)).toBe(true);
  expect(
    error.mock.calls.find(
      ([message]) => message === "[OpenUncensored] API Error",
    )?.[1],
  ).toMatchObject({
    occurrenceEvidence: {
      model: providerModel,
      providerRequestId: "ou_keycheck_fixture",
    },
    retryEvidence: { failedAttempts: 3, ending: "retries-exhausted" },
  });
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
