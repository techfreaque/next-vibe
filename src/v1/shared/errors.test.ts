import { expect, it } from "bun:test";
import { APICallError, StreamProviderError } from "ai";

import { scopedTranslation } from "../i18n";
import {
  extractUpstreamRateLimit,
  upstreamErrorClass,
  upstreamRateLimitError,
} from "./errors";

const { t } = scopedTranslation.scopedT("en-GLOBAL");

function rateLimited(body: string): APICallError {
  return new APICallError({
    message: body,
    url: "https://upstream.invalid/v1/chat/completions",
    requestBodyValues: {},
    statusCode: 429,
    responseHeaders: { "retry-after": "120", "x-request-id": "test-provider-429" },
    responseBody: body,
  });
}

it("keeps a normal upstream 429 as a retryable rate limit", () => {
  const limit = extractUpstreamRateLimit(
    rateLimited('{"error":{"code":"rate_limit_exceeded"}}'),
  );
  expect(limit?.providerBudgetExhausted).toBeUndefined();
  expect(limit?.supplierReceipt).toEqual({
    code: "rate_limit_exceeded",
    requestId: "test-provider-429",
  });
  const error = upstreamRateLimitError(limit!, t);
  expect(error.status).toBe(429);
  expect(error.headers["Retry-After"]).toBe("120");
  expect(JSON.stringify(error)).not.toContain("test-provider-429");
});

it("reports our exhausted provider budget as 503 without leaking it", () => {
  const body =
    '{"error":{"code":"api_key_usd_limit","budget":{"limit":30,"spent":30.88}}}';
  const limit = extractUpstreamRateLimit(rateLimited(body));
  expect(limit?.providerBudgetExhausted).toBe(true);
  const error = upstreamRateLimitError(limit!, t);
  expect(error.status).toBe(503);
  expect(error.type).toBe("server_error");
  expect(error.message).not.toContain("30.88");
  expect(error.message).not.toContain("budget");
});

it("reports an overloaded Venice model as service capacity with Retry-After", () => {
  const limit = extractUpstreamRateLimit(new APICallError({
    message: "The model is currently overloaded. Please try again later.",
    url: "https://upstream.invalid/v1/chat/completions",
    requestBodyValues: {},
    statusCode: 429,
    responseHeaders: { "retry-after": "120" },
    responseBody: '{"error":"The model is currently overloaded. Please try again later."}',
    data: {
      error: { code: "model_overloaded" },
      venice_request_id: "00000000-0000-4000-8000-000000000001",
    },
  }));
  expect(limit?.modelOverloaded).toBe(true);
  expect(upstreamRateLimitError(limit!, t)).toMatchObject({
    status: 503,
    code: "model_overloaded",
    headers: { "Retry-After": "120" },
  });
});

it("classifies an upstream busy stream even when the vendor omits its status", () => {
  const message = "The requested service is temporarily unavailable. Please try again later.";
  expect(upstreamErrorClass(new StreamProviderError({ message }))).toBe(
    "upstream_stream_busy",
  );
  expect(
    upstreamErrorClass(new StreamProviderError({ message, statusCode: 504 })),
  ).toBe("upstream_stream_http_504");
  expect(upstreamErrorClass(new Error(message))).toBe("upstream_Error");
  expect(upstreamErrorClass(rateLimited("busy"))).toBe("upstream_http_429");
});

it("allows a sibling route to serve after a provider ends the free offer", () => {
  const error = new APICallError({
    message: "The free offer has ended",
    url: "https://upstream.invalid/v1/chat/completions",
    requestBodyValues: {},
    statusCode: 400,
    responseBody: '{"error":{"code":"free_tier_ended"}}',
  });
  expect(upstreamErrorClass(error)).toBe("upstream_model_unavailable");
});

it("answers a provider's own window refusal as a context overflow", () => {
  // Prod 2027-01-01: NanoGPT refused a /v1/responses call, the client read
  // "upstream_error" and gave up instead of compacting.
  const refusal = rateLimited(
    '{"error":{"message":"Your prompt exceeds the model\'s context length.","code":"context_length_exceeded"}}',
  );
  expect(
    upstreamErrorClass(
      new APICallError({
        message: refusal.message,
        url: "https://provider.invalid/chat/completions",
        requestBodyValues: {},
        statusCode: 400,
        responseBody: refusal.responseBody,
      }),
    ),
  ).toBe("context_length_exceeded");
  // The same words on a rate limit stay a rate limit.
  expect(upstreamErrorClass(refusal)).toBe("upstream_http_429");
});
