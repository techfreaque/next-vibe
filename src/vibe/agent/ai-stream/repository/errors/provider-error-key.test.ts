/**
 * Upstream error parts seen on prod (2026-11-17) map to a message that tells
 * the user what to do, instead of a generic "no response".
 */

import { fingerprintFromEvidence } from "next-vibe/logger/fingerprint-evidence";
import { describe, expect, it } from "vitest";

import {
  explicitUpstreamHttpStatus,
  isProviderTermsRefusalText,
  providerErrorTranslationKey,
  upstreamHttpFailureClass,
} from "./provider-error-key";
import { isTransientErrorText } from "./transient";

describe("providerErrorTranslationKey", () => {
  it("identifies the provider's per-image limit without treating a token limit as an image error", () => {
    expect(providerErrorTranslationKey("image exceeds 10 MB maximum")).toBe(
      "errors.imageTooLarge",
    );
    expect(
      providerErrorTranslationKey(
        "Downloaded image content cannot exceed 30MB",
      ),
    ).toBe("errors.imageTooLarge");
    expect(providerErrorTranslationKey("Input exceeds 3000 tokens")).toBeNull();
  });

  it("names the per-request image count limit instead of a generic stream error", () => {
    expect(
      providerErrorTranslationKey(
        'This request includes 18 image inputs. A maximum of 10 image inputs is allowed per request. Reduce the number of images and try again. HTTP 400 {"error":{"type":"invalid_request_error","code":"image_input_limit_exceeded"}}',
        400,
      ),
    ).toBe("errors.tooManyImages");
    expect(
      providerErrorTranslationKey(
        '{"error":{"code":"image_input_limit_exceeded"}}',
      ),
    ).toBe("errors.tooManyImages");
  });

  it("distinguishes the HTTP request byte limit from a context token limit", () => {
    expect(
      providerErrorTranslationKey(
        '{"error":{"code":"upstream_rejected_request","message":"Upstream returned 413 Request Entity Too Large"}}',
      ),
    ).toBe("errors.providerRequestTooLarge");
    expect(
      providerErrorTranslationKey(
        'HTTP 413 {"error":{"code":"upstream_rejected_request"}}',
      ),
    ).toBe("errors.providerRequestTooLarge");
    expect(providerErrorTranslationKey("The request took 413 ms")).toBeNull();
  });

  it("gives the user a recovery path for a provider's image decoding failure", () => {
    expect(
      providerErrorTranslationKey(
        "Image not valid. The image data could not be decoded. Send a complete base64 encoded image.",
      ),
    ).toBe("errors.providerInvalidImage");
  });

  it("names the provider's request duration limit", () => {
    // NanoGPT, prod 2026-12-18 (GLM 5.3 Uncensored after 29 min of answer).
    expect(
      providerErrorTranslationKey(
        "The request exceeded the maximum supported duration. Please retry.",
      ),
    ).toBe("errors.providerDurationLimit");
    // The Venice stream wrapper sees the code even if the SDK exposes only
    // the provider's plain message to the chat loop.
    expect(
      providerErrorTranslationKey("stream_over_activity_timeout"),
    ).toBe("errors.providerDurationLimit");
    expect(
      providerErrorTranslationKey("The request exceeded the 900 second maximum runtime. Please try again."),
    ).toBe("errors.providerDurationLimit");
  });

  it("names a reasoning-only output budget instead of a generic stream failure", () => {
    // Gab AI, prod 2026-12-15 (Arya after a tool step).
    expect(
      providerErrorTranslationKey(
        "The model used its output budget for reasoning without producing an answer. Increase max_tokens for a new request.",
      ),
    ).toBe("errors.reasoningBudgetExhausted");
    expect(
      providerErrorTranslationKey(
        '{"error":{"code":"response_budget_exhausted","message":"Output budget exhausted"}}',
      ),
    ).toBe("errors.reasoningBudgetExhausted");
    expect(
      providerErrorTranslationKey("max_tokens must be at least 1"),
    ).not.toBe("errors.reasoningBudgetExhausted");
  });

  it("overloads and outages say retry or switch", () => {
    expect(
      providerErrorTranslationKey(
        "Model is temporarily overloaded. Please try again after 5 seconds or choose another model.",
      ),
    ).toBe("errors.providerBusy");
    expect(
      providerErrorTranslationKey(
        "The requested service is temporarily unavailable. Please try again later.",
      ),
    ).toBe("errors.providerBusy");
  });

  it("reports a provider key spend cap separately from a generic 429", () => {
    expect(
      providerErrorTranslationKey(
        'HTTP 429: {"error":{"code":"api_key_usd_limit","message":"Projected spend exceeds the limit"}}',
      ),
    ).toBe("errors.providerCreditsUnavailable");
    expect(
      providerErrorTranslationKey(
        'HTTP 429: {"error":{"code":"rate_limit_exceeded"}}',
      ),
    ).toBe("errors.providerBusy");
  });

  it("keeps a provider billing uncertainty distinct from a credit limit or outage", () => {
    const message = "Billing status is uncertain. Check the request status.";
    expect(providerErrorTranslationKey(message)).toBe(
      "errors.providerBillingUncertain",
    );
    expect(isTransientErrorText(message)).toBe(false);
    const report = "[AI Stream] Provider emitted error part";
    const sample = { apiProvider: "nano-gpt", error: message };
    const fingerprint = fingerprintFromEvidence("error", null, report, [
      sample,
    ]);
    expect(fingerprint).toBeDefined();
    expect(
      fingerprintFromEvidence("error", null, report, [
        {
          ...sample,
          providerModel: "Gemma-4-26B",
          providerRequestId: "req-next",
        },
      ]),
    ).toBe(fingerprint);
    expect(
      fingerprintFromEvidence("error", null, report, [
        { ...sample, apiProvider: "openuncensored" },
      ]),
    ).not.toBe(fingerprint);
  });

  it("a stalled upstream stream reads as a dropped connection, not overload", () => {
    // OpenUncensored mid-stream error part, prod 2026-12-04 (GLM 5.3 Uncensored)
    expect(providerErrorTranslationKey("stream stalled (ReadTimeout)")).toBe(
      "errors.upstreamConnectionClosed",
    );
    expect(providerErrorTranslationKey("Gateway timed out (504)")).toBe(
      "errors.providerBusy",
    );
  });

  it("provider moderation reads as a content filter", () => {
    expect(
      providerErrorTranslationKey("Your prompt was blocked by safety filters"),
    ).toBe("errors.contentFiltered");
    expect(
      providerErrorTranslationKey(
        "Upstream error from Alibaba: Output data may contain inappropriate content.",
      ),
    ).toBe("errors.contentFiltered");
    expect(
      providerErrorTranslationKey("Gemini finished with PROHIBITED_CONTENT"),
    ).toBe("errors.contentFiltered");
    // OpenRouter 403 for a request the upstream refused (prod 12-08), not
    // an account/edge 403.
    expect(
      providerErrorTranslationKey(
        'The request is prohibited due to a violation of provider Terms Of Service. HTTP 403 {"error":{"code":403}}',
        403,
      ),
    ).toBe("errors.contentFiltered");
    // StepFun via OpenRouter, HTTP 451 (prod 2026-12-15).
    expect(
      providerErrorTranslationKey(
        '[StepFun] The content you provided or machine outputted is blocked. HTTP 451 {"error":{"message":"Provider returned error","code":451,"metadata":{"raw":"{\\"error\\":{\\"message\\":\\"The content you provided or machine outputted is blocked.\\",\\"type\\":\\"censorship_blocked\\"}}"}}}',
        451,
      ),
    ).toBe("errors.contentFiltered");
  });

  it("distinguishes an empty provider response from a generic 502 or a dropped stream", () => {
    expect(
      providerErrorTranslationKey(
        'HTTP 502 {"error":{"code":"empty_response"}}',
        502,
      ),
    ).toBe("errors.noResponse");
    expect(
      providerErrorTranslationKey(
        "No output generated. The model stream ended without a finish chunk.",
      ),
    ).toBe("errors.upstreamConnectionClosed");
  });

  it("tells a router's Terms of Service refusal apart from a model's own content filter", () => {
    expect(
      isProviderTermsRefusalText(
        'The request is prohibited due to a violation of provider Terms Of Service. HTTP 403 {"error":{"code":403}}',
      ),
    ).toBe(true);
    expect(
      isProviderTermsRefusalText("Gemini finished with PROHIBITED_CONTENT"),
    ).toBe(false);
    expect(isProviderTermsRefusalText(null)).toBe(false);
  });

  it("an upstream account / edge refusal reads as model unavailable", () => {
    expect(
      providerErrorTranslationKey(
        "This request requires more credits, or fewer max_tokens. You requested up to 935342 tokens, but can only afford 767542.",
      ),
    ).toBe("errors.modelUnavailable");
    expect(
      providerErrorTranslationKey(
        'FreedomGPT edge returned 403 "Attention Required! | Cloudflare" (Cloudflare block/challenge)',
      ),
    ).toBe("errors.modelUnavailable");
  });

  it("offers another model when the provider exhausts its worker resources", () => {
    expect(
      providerErrorTranslationKey(
        'HTTP 546 {"error":{"code":"WORKER_RESOURCE_LIMIT","message":"Request failed to acquire compute resources"}}',
      ),
    ).toBe("errors.modelUnavailable");
    expect(providerErrorTranslationKey("Request took 546 ms")).toBeNull();
  });

  it("offers another model when UncensoredAI rejects its API key with HTTP 400", () => {
    expect(
      providerErrorTranslationKey(
        'Invalid or inactive API key HTTP 400 {"error":{"message":"Invalid or inactive API key","type":"invalid_request_error","code":"api_error"}}',
        400,
      ),
    ).toBe("errors.modelUnavailable");
  });

  it("offers another model when NanoGPT retires a route", () => {
    expect(
      providerErrorTranslationKey(
        'HTTP 410 {"error":{"code":"model_retired"}}',
      ),
    ).toBe("errors.modelUnavailable");
  });

  it("uses the provider's error code before interpreting its message", () => {
    expect(
      providerErrorTranslationKey("Model unavailable", 502, {
        code: "empty_response",
      }),
    ).toBe("errors.noResponse");
    expect(
      providerErrorTranslationKey("Request failed", 404, {
        code: "model_not_found",
      }),
    ).toBe("errors.modelUnavailable");
    expect(
      providerErrorTranslationKey("A file for this model was not found"),
    ).toBeNull();
  });

  it("names the picture limit in the wording Venice uses", () => {
    expect(
      providerErrorTranslationKey(
        'Bad Request HTTP 400 {"error":"At most 10 image(s) may be provided in one request."}',
      ),
    ).toBe("errors.tooManyImages");
  });

  it("offers another model when the provider has no route for the attachment", () => {
    expect(
      providerErrorTranslationKey(
        'HTTP 400 {"error":{"message":"No available route for this model supports non-text media input","type":"invalid_request_error"}}',
      ),
    ).toBe("mediaCompatibility.providerMediaUnsupported");
    expect(
      providerErrorTranslationKey(
        'Bad Request HTTP 400 {"error":"At most 0 image(s) may be provided in one prompt. (parameter=image)"}',
      ),
    ).toBe("mediaCompatibility.providerMediaUnsupported");
    expect(
      providerErrorTranslationKey("Request contains non-text media input"),
    ).toBeNull();
  });

  it("a malformed tool call says the partial reply is saved and to continue", () => {
    // NanoGPT, prod 2026-11-20 (GLM 5.3 Uncensored, two support reports)
    expect(
      providerErrorTranslationKey(
        "Partial response received, but the final tool call was malformed and was not executed.",
      ),
    ).toBe("errors.malformedToolCall");
    expect(
      providerErrorTranslationKey("Invalid tool call: arguments are not JSON"),
    ).toBe("errors.malformedToolCall");
    expect(providerErrorTranslationKey("malformed_tool_call", 502)).toBe(
      "errors.malformedToolCall",
    );
    expect(
      providerErrorTranslationKey(
        "Upstream error: The model generated a tool call with mismatched argument types. Retry the request.",
      ),
    ).toBe("errors.malformedToolCall");
    expect(
      providerErrorTranslationKey("Request has a mismatched argument type"),
    ).toBeNull();
  });

  it("a context-length overflow tells the user to shorten or switch model", () => {
    // Parasail via Uncensored LM, prod 2026-11-25 (248k-char pasted message)
    expect(
      providerErrorTranslationKey(
        'Parasail API error: 400 - {"error":{"message":"This model\'s maximum context length is 65536 tokens. However, you requested 1000 output tokens and your prompt contains at least 64537 input tokens, for a total of at least 65537 tokens. Please reduce the length of the input prompt or the number of requested output tokens. (parameter=input_tokens, value=64537)","type":"BadRequestError","param":"input_tokens","code":400}}',
      ),
    ).toBe("errors.contextTooLong");
  });

  it("tells the user the response connection was interrupted when the stream stops", () => {
    expect(
      providerErrorTranslationKey(
        "The model stopped responding. Please retry.",
      ),
    ).toBe("errors.upstreamConnectionClosed");
    // OpenUncensored GLM 5.3 Uncensored, 370 s without output (prod 2026-12-19).
    expect(
      providerErrorTranslationKey(
        "The provider stopped responding in the middle of the stream; please retry.",
      ),
    ).toBe("errors.upstreamConnectionClosed");
    expect(
      isTransientErrorText(
        "The provider stopped responding in the middle of the stream; please retry.",
      ),
    ).toBe(true);
    const nanoGptStop = "The upstream stream stopped making progress. Please retry.";
    expect(providerErrorTranslationKey(nanoGptStop)).toBe(
      "errors.upstreamConnectionClosed",
    );
    expect(isTransientErrorText(nanoGptStop)).toBe(true);
    expect(
      providerErrorTranslationKey("Stream interrupted: peer closed connection"),
    ).toBe("errors.upstreamConnectionClosed");
    // OpenRouter grok-4.7 mid-answer (prod 2026-12-11).
    expect(
      providerErrorTranslationKey(
        "Stream ended before a terminal response event",
      ),
    ).toBe("errors.upstreamConnectionClosed");
  });

  it("recognizes incomplete tool frames and missing argument tags", () => {
    expect(
      providerErrorTranslationKey(
        "Invalid tool call: missing argument opening tag",
      ),
    ).toBe("errors.malformedToolCall");
    expect(
      providerErrorTranslationKey(
        "Upstream emitted an incomplete Kimi tools frame",
      ),
    ).toBe("errors.malformedToolCall");
  });

  it("unknown or missing provider errors fall back to the caller's message", () => {
    expect(providerErrorTranslationKey(null)).toBeNull();
    expect(
      providerErrorTranslationKey("Something unexpected happened upstream."),
    ).toBeNull();
  });

  it("classifies a Gab AI access denial inside a successful HTTP stream", () => {
    expect(
      providerErrorTranslationKey(
        "The selected model provider denied access. Automatic retries cannot resolve this. Please contact Gab AI support.",
        200,
      ),
    ).toBe("errors.modelUnavailable");
    expect(providerErrorTranslationKey("Access denied", 200)).toBeNull();
    expect(
      providerErrorTranslationKey(
        "This request needs a temporary authorization of 267 credits. Your balance is 796 credits, but other running requests have reserved credits. Wait for those requests to finish, then retry. Only actual usage is billed.",
      ),
    ).toBe("errors.providerBusy");
    expect(
      providerErrorTranslationKey(
        "This request can use up to 268 credits based on its maximum output setting, but only 266 credits are available. This is a temporary authorization, not the expected final charge; only actual usage is billed. Reduce max_tokens, choose a less expensive model, or add credits.",
      ),
    ).toBe("errors.modelUnavailable");
    expect(
      providerErrorTranslationKey(
        "The model failed to generate a response. Please try again.",
      ),
    ).toBe("errors.providerBusy");
  });

  it("uses the status of an upstream attempt when its text is generic", () => {
    expect(providerErrorTranslationKey("Internal server error", 500)).toBe(
      "errors.providerBusy",
    );
    const gatewayError = "HTTP 502 Cloudflare";
    expect(providerErrorTranslationKey(gatewayError)).toBe(
      "errors.modelUnavailable",
    );
    expect(
      providerErrorTranslationKey(
        gatewayError,
        explicitUpstreamHttpStatus(gatewayError),
      ),
    ).toBe("errors.providerBusy");
    expect(
      providerErrorTranslationKey("Upstream refused the request", 403),
    ).toBeNull();
    expect(providerErrorTranslationKey("The request took 500 ms")).toBeNull();
    expect(providerErrorTranslationKey("insufficient API credits", 503)).toBe(
      "errors.providerCreditsUnavailable",
    );
    expect(
      providerErrorTranslationKey(
        "Your OpenUncensored credits are used up. HTTP 402 insufficient_quota",
      ),
    ).toBe("errors.providerCreditsUnavailable");
    expect(upstreamHttpFailureClass(429)).toBe("rate-limit");
    expect(upstreamHttpFailureClass(529)).toBe("upstream-overload");
    expect(upstreamHttpFailureClass(504)).toBe("upstream-timeout");
    expect(upstreamHttpFailureClass(502)).toBe(upstreamHttpFailureClass(500));
  });
});

it("reads a gateway's lost connection to its host as interrupted, not as a bad request", () => {
  const text =
    'error sending request from [2001:db8::1]:35654 for https://host.example.com/v1/chat/completions ([2001:db8::2]:443): client error (SendRequest): connection error: connection reset HTTP 400 {"error":{"type":"invalid_request_error","code":"api_error"}}';
  expect(providerErrorTranslationKey(text, 400)).toBe(
    "errors.upstreamConnectionClosed",
  );
  expect(isTransientErrorText(text)).toBe(true);
});

it("sends a crash of the provider's own server to another model", () => {
    const text =
      'syns is not iterable HTTP 400 {"error":{"message":"syns is not iterable","type":"invalid_request_error","code":"api_error"}}';
    expect(providerErrorTranslationKey(text, 400)).toBe(
      "errors.modelUnavailable",
    );
    // Our own script error has no HTTP answer behind it.
    expect(providerErrorTranslationKey("x is not iterable")).toBeNull();
  });

it("reads OpenUncensored's no_provider_available refusal as a busy provider", () => {
  for (const text of [
    "This model is temporarily busy or unavailable. Please retry shortly.",
    "no_provider_available",
  ]) {
    expect(providerErrorTranslationKey(text)).toBe("errors.providerBusy");
    expect(isTransientErrorText(text)).toBe(true);
  }
});
