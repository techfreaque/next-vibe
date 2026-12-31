/**
 * Regression tests for TTS provider transient retry and error sanitization.
 *
 * Prod incident 2026-11-26 (NanoGPT outage, 17:53-19:17 UTC): NanoGPT returned
 * HTTP 503 (`async_billing_reservation_failed`, `account_model_restriction_unavailable`),
 * HTTP 500 (`server_error`), HTTP 429 (`api_key_usage_unavailable`), and TCP
 * connect timeouts for `gemini-puck` (`google/gemini-3.8-flash-lite-tts:Puck`).
 * TTS did not retry transient upstream failures and leaked raw NanoGPT billing
 * JSON verbatim to the user, making customers think their own credits failed.
 */

import { describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";
import {
  describeTtsProviderRejection,
  extractTtsProviderErrorMessage,
  fetchTtsWithRetry,
  formatTtsProviderFailure,
  isTtsAvailabilityRejection,
  isRetryableTtsNetworkError,
  isRetryableTtsStatus,
  parseRetryAfterMs,
  type TtsFetchImpl,
  ttsProviderHttpFailureClass,
  ttsProviderMessageForLog,
} from "./provider-retry";

const { t } = scopedTranslation.scopedT(defaultLocale);

const NANOGPT_BILLING_503 = JSON.stringify({
  error: {
    message: "Billing reservation failed",
    type: "server_error",
    param: null,
    code: "async_billing_reservation_failed",
  },
});

const NANOGPT_MODEL_ACCESS_503 = JSON.stringify({
  error: {
    message: "Unable to verify model access. Please retry shortly.",
    type: "server_error",
    param: null,
    code: "account_model_restriction_unavailable",
  },
});

const NANOGPT_SERVER_500 = JSON.stringify({
  error: {
    message: "Request failed with status 500",
    type: "server_error",
    param: null,
    code: "server_error",
  },
});

function createSilentLogger(): ReturnType<typeof createEndpointLogger> {
  return createEndpointLogger(false, defaultLocale);
}

describe("TTS provider rejection diagnostics", () => {
  it("keeps daily provider quota distinct from a timeout and short-lived throttling", () => {
    expect(ttsProviderHttpFailureClass(429, "api_key_usd_limit")).toBe("daily-quota");
    expect(ttsProviderHttpFailureClass(429, null)).toBe("rate-limit");
    expect(ttsProviderHttpFailureClass(503, null)).toBe("upstream-unavailable");
    expect(ttsProviderHttpFailureClass(504, null)).toBe("upstream-timeout");
    expect(isRetryableTtsStatus(408)).toBe(true);
  });

  it("keeps the gateway code and correlation headers without retaining the body", async () => {
    const body = JSON.stringify({
      error: {
        message:
          "The audio provider could not process this request. Please revise it and try again.",
        type: "invalid_request_error",
        param: null,
        code: "TTS_PROVIDER_REJECTED",
      },
    });
    const headers = new Headers({
      "request-id": "tts_fixture_1",
      "cf-ray": "fixture-FRA",
    });

    expect(await describeTtsProviderRejection(headers, body)).toEqual({
      providerErrorCode: "TTS_PROVIDER_REJECTED",
      providerErrorType: "invalid_request_error",
      providerErrorField: null,
      providerRequestId: "tts_fixture_1",
      providerEdgeRay: "fixture-FRA",
      providerErrorBodyKind: "structured-error",
    });
  });

  it("distinguishes an empty gateway rejection from an unrecognized response", async () => {
    const headers = new Headers();
    const empty = await describeTtsProviderRejection(headers, "");
    const unrecognized = await describeTtsProviderRejection(
      headers,
      '{"reason":"request refused"}',
    );
    expect(empty).toMatchObject({
      providerErrorCode: null,
      providerErrorBodyKind: "empty",
    });
    expect(unrecognized).toMatchObject({
      providerErrorCode: null,
      providerErrorBodyKind: "unrecognized",
    });
  });

  it("logs the provider's reason but never the spoken text", async () => {
    const log = (message: string, spokenText: string): Promise<string> =>
      ttsProviderMessageForLog(
        "OpenRouter",
        new Response(null, { status: 400 }),
        JSON.stringify({ error: { code: 400, message } }),
        spokenText,
      );
    const spoken = "Good evening, this line belongs to one listener only.";
    expect(await log("Voice matilda is not supported", spoken)).toBe(
      "Voice matilda is not supported",
    );
    for (const message of [
      `Invalid input: "${spoken}"`,
      'Invalid input near "this LINE  belongs to"',
    ]) {
      expect(await log(message, spoken)).toBe(
        "withheld: repeats the request text",
      );
    }
    expect(await log('Cannot speak "hush"', "hush")).toBe(
      "withheld: repeats the request text",
    );
  });

  it("retains a valid code when a sibling field is malformed", async () => {
    const result = await describeTtsProviderRejection(
      new Headers({ "x-request-id": "not a request token" }),
      JSON.stringify({
        error: {
          code: "TTS_PROVIDER_REJECTED",
          type: 400,
          param: "echoed input",
        },
      }),
    );

    expect(result.providerErrorCode).toBe("TTS_PROVIDER_REJECTED");
    expect(result.providerErrorType).toBeNull();
    expect(result.providerErrorField).toBeNull();
    expect(result.providerRequestId).toBeNull();
  });
});

describe("TTS provider transient retry", () => {
  it("keeps the transport code when an Eden request exhausts its time budget", async () => {
    let clock = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      clock += 26_000;
      return Promise.reject(
        new TypeError("fetch failed", {
          cause: Object.assign(new Error("connection reset"), {
            code: "ECONNRESET",
          }),
        }),
      );
    };
    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://tts.example.test/",
      init: { method: "POST" },
      logger: createSilentLogger(),
      providerLabel: "Eden AI",
      now: () => clock,
    });

    expect(result).toMatchObject({
      ok: false,
      attempts: 1,
      retryable: true,
      networkEvidence: {
        errorName: "TypeError",
        errorCode: null,
        causeName: "Error",
        causeCode: "ECONNRESET",
        elapsedMs: 26_000,
        retryEnd: "time-budget",
      },
    });
  });

  it("retries NanoGPT 503 billing reservation and 500 errors and recovers on success", async () => {
    const delays: number[] = [];
    const error = mock();
    const logger = { ...createSilentLogger(), error };
    const responses = [
      new Response(NANOGPT_BILLING_503, {
        status: 503,
        headers: { "request-id": "tts-fixture-503", "cf-ray": "fixture-FRA" },
      }),
      new Response(NANOGPT_SERVER_500, { status: 500 }),
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          "content-type": "audio/mpeg",
          "request-id": "tts-fixture-200",
          "cf-ray": "fixture-LHR",
        },
      }),
    ];
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      const next = responses[callCount];
      callCount++;
      return next ?? new Response(null, { status: 500 });
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger,
      providerLabel: "NanoGPT",
      context: { model: "google/gemini-3.8-flash-lite-tts", voice: "Puck" },
      sleep: async (ms) => {
        delays.push(ms);
      },
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response.status).toBe(200);
    expect(result.attempts).toBe(3);
    expect(callCount).toBe(3);
    expect(delays).toEqual([500, 1500]);
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenCalledWith(
      "[TTS] Upstream provider transient error, retrying",
      expect.objectContaining({
        provider: "NanoGPT",
        providerFailureClass: "upstream-unavailable",
        providerErrorCode: "async_billing_reservation_failed",
        providerRequestId: "tts-fixture-503",
        providerEdgeRay: "fixture-FRA",
        status: 503,
      }),
      expect.objectContaining({
        recovered: true,
        retryAttempts: 3,
        occurrenceEvidence: expect.objectContaining({
          providerRequestId: "tts-fixture-503",
          retryRequestId: "tts-fixture-200",
          retryStatus: 200,
          recovered: true,
        }),
        retryResponse: {
          status: 200,
          providerRequestId: "tts-fixture-200",
          providerEdgeRay: "fixture-LHR",
        },
      }),
    );
  });

  it("stops after maxAttempts on persistent 503 and leaves the final body readable", async () => {
    const error = mock();
    const logger = { ...createSilentLogger(), error };
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      return new Response(NANOGPT_MODEL_ACCESS_503, { status: 503 });
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger,
      providerLabel: "NanoGPT",
      sleep: async () => undefined,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response.status).toBe(503);
    expect(result.attempts).toBe(3);
    expect(callCount).toBe(3);
    const body = await result.response.text();
    expect(body).toBe(NANOGPT_MODEL_ACCESS_503);
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenCalledWith(
      "[TTS] Upstream provider transient error, retrying",
      expect.objectContaining({ provider: "NanoGPT", status: 503 }),
      expect.objectContaining({
        recovered: false,
        retryAttempts: 3,
        occurrenceEvidence: expect.objectContaining({
          status: 503,
          retryStatus: 503,
          recovered: false,
        }),
        retryResponse: {
          status: 503,
          providerRequestId: null,
          providerEdgeRay: null,
        },
      }),
    );
  });

  it("does not retry non-retryable 400 client errors", async () => {
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      return new Response(
        JSON.stringify({ error: { message: "Input text exceeds limit" } }),
        { status: 400 },
      );
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep: async () => undefined,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response.status).toBe(400);
    expect(result.attempts).toBe(1);
    expect(callCount).toBe(1);
  });

  it("stops retrying when an upstream attempt already exceeded the retry time budget", async () => {
    let currentTime = 0;
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      // Simulate the 46s upstream NanoGPT stall observed in prod.
      currentTime += 46_000;
      return new Response(NANOGPT_BILLING_503, { status: 503 });
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      now: () => currentTime,
      sleep: async () => undefined,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.attempts).toBe(1);
    expect(callCount).toBe(1);
  });

  it("records final HTTP rejection timing and why it was not retried", async () => {
    const startedAt = Date.parse("2026-01-01T00:00:00Z");
    let time = startedAt;
    const result = await fetchTtsWithRetry({
      fetchImpl: async () => {
        time += 230;
        return new Response("Unsupported voice", { status: 400 });
      },
      url: "https://example.test/tts",
      init: { method: "POST" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      now: () => time,
    });

    expect(result).toMatchObject({
      ok: true,
      attempts: 1,
      httpFailure: {
        requestStartedAt: "2026-01-01T00:00:00.000Z",
        headersMs: 230,
        elapsedMs: 230,
        retryAfterMs: null,
        retryEnd: "non-retryable",
      },
    });
  });

  it("retries transient connect timeout errors and recovers", async () => {
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      if (callCount === 1) {
        return Promise.reject(
          new Error(
            "Connect Timeout Error (attempted address: api.nano-gpt.com:443, timeout: 10000ms)",
          ),
        );
      }
      return new Response(new Uint8Array([4, 5, 6]), { status: 200 });
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep: async () => undefined,
    });

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.response.status).toBe(200);
    expect(result.attempts).toBe(2);
  });

  it("does not retry AbortError", async () => {
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      const err = new Error("The operation was aborted");
      err.name = "AbortError";
      return Promise.reject(err);
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep: async () => undefined,
    });

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.retryable).toBe(false);
    expect(result.attempts).toBe(1);
    expect(callCount).toBe(1);
  });

  it("returns an exhausted NanoGPT daily cap without repeating the request", async () => {
    const body = { error: { code: "api_key_usd_limit" } };
    const fetchImpl = mock<TtsFetchImpl>(async () =>
      Response.json(body, { status: 429 }),
    );
    const sleep = mock(async () => undefined);
    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep,
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.response.status).toBe(429);
      expect(await result.response.json()).toEqual(body);
    }
  });

  it("waits for the full Retry-After delay when the retry fits", async () => {
    const delays: number[] = [];
    let callCount = 0;
    const fetchImpl: TtsFetchImpl = async () => {
      callCount++;
      if (callCount === 1) {
        return new Response(
          JSON.stringify({
            error: {
              message: "Usage could not be verified. Please retry.",
              code: "api_key_usage_unavailable",
            },
          }),
          { status: 429, headers: { "retry-after": "12" } },
        );
      }
      return new Response(new Uint8Array([7]), { status: 200 });
    };

    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://api.nano-gpt.com/api/v1/audio/speech",
      init: { method: "POST", body: "{}" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep: async (ms) => {
        delays.push(ms);
      },
    });

    expect(result.ok).toBe(true);
    expect(delays).toEqual([12_000]);
  });

  it("returns a throttled response intact when the delay exceeds the retry budget", async () => {
    const body = { error: { code: "api_key_usage_unavailable" } };
    const fetchImpl = mock<TtsFetchImpl>(async () =>
      Response.json(body, { status: 429, headers: { "retry-after": "30" } }),
    );
    const sleep = mock(async () => undefined);
    const result = await fetchTtsWithRetry({
      fetchImpl,
      url: "https://tts.example.test/",
      init: { method: "POST" },
      logger: createSilentLogger(),
      providerLabel: "NanoGPT",
      sleep,
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.response.status).toBe(429);
      expect(await result.response.json()).toEqual(body);
    }
  });
});

describe("TTS provider error sanitization", () => {
  it.each([
    ["OpenRouter", ""],
    [
      "NanoGPT",
      JSON.stringify({
        error: {
          code: "TTS_PROVIDER_REJECTED",
          type: "invalid_request_error",
          message: "TTS provider rejected the request",
        },
      }),
    ],
  ])("offers voice recovery for an opaque 400 from %s", async (providerLabel, rawBody) => {
    const failure = await formatTtsProviderFailure({
      providerLabel,
      status: 400,
      headers: new Headers(),
      rawBody,
      t,
    });

    expect(failure.availabilityFailure).toBeUndefined();
    expect(failure.errorType).toBe(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
    expect(String(failure.message)).toContain("Try another voice.");
  });

  it("hides raw NanoGPT billing reservation JSON on 503/500/429 and reassures user credits were not charged", async () => {
    const cases: ReadonlyArray<readonly [number, string]> = [
      [503, NANOGPT_BILLING_503],
      [503, NANOGPT_MODEL_ACCESS_503],
      [500, NANOGPT_SERVER_500],
      [429, '{"error":{"message":"api_key_usage_unavailable"}}'],
    ];
    for (const [status, rawBody] of cases) {
      const failure = await formatTtsProviderFailure({
        providerLabel: "NanoGPT",
        status,
        headers: new Headers(),
        rawBody,
        t,
      });

      expect(failure.success).toBe(false);
      if (failure.success) {
        continue;
      }
      expect(failure.errorType).toBe(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
      expect(failure.message).toBe(t("post.errors.providerUnavailable"));
      expect(failure.message).not.toContain("Billing reservation");
      expect(failure.message).not.toContain("async_billing_reservation_failed");
      expect(failure.message).not.toContain("{");
    }
  });

  it("uses the NanoGPT restriction code even when the error has no regional message", async () => {
    const failure = await formatTtsProviderFailure({
      providerLabel: "NanoGPT",
      status: 403,
      headers: new Headers(),
      rawBody: JSON.stringify({ error: { code: "restricted_jurisdiction" } }),
      t,
    });
    expect(failure.availabilityFailure).toBe(true);
    expect(failure.message).toBe(t("post.errors.providerUnavailable"));
  });

  it("takes a paused model family for an outage, without the provider's words on our account", async () => {
    const message =
      "Access to OpenAI models (GPT, o-series, ChatGPT, image, audio and video models) is temporarily restricted for this account because of content policy violations. Current restriction ends at 2026-12-31 12:38 UTC.";
    const failure = await formatTtsProviderFailure({
      providerLabel: "NanoGPT",
      status: 403,
      headers: new Headers(),
      rawBody: JSON.stringify({
        error: {
          code: "account_temporarily_restricted",
          type: "permission_error",
          message,
        },
      }),
      t,
    });
    expect(failure.availabilityFailure).toBe(true);
    expect(failure.message).toBe(t("post.errors.providerUnavailable"));
    // Dictation asks with the raw answer.
    expect(isTtsAvailabilityRejection(message)).toBe(true);
  });

  it("preserves a 403 permission failure unrelated to availability", async () => {
    const failure = await formatTtsProviderFailure({
      providerLabel: "NanoGPT",
      status: 403,
      headers: new Headers(),
      rawBody: JSON.stringify({
        error: {
          code: "permission_denied",
          message: "Invalid API permissions",
        },
      }),
      t,
    });
    expect(failure.availabilityFailure).toBeUndefined();
    expect(failure.message).toBe(
      t("post.errors.conversionFailed", {
        error: "Invalid API permissions",
      }),
    );
  });

  it("extracts a clean message from non-outage 400 JSON errors instead of raw JSON", async () => {
    const failure = await formatTtsProviderFailure({
      providerLabel: "NanoGPT",
      status: 400,
      headers: new Headers(),
      rawBody: JSON.stringify({
        error: { message: "Text must be 4096 characters or fewer." },
      }),
      t,
    });

    expect(failure.success).toBe(false);
    if (failure.success) {
      return;
    }
    expect(failure.message).toBe(
      t("post.errors.conversionFailed", {
        error: "Text must be 4096 characters or fewer.",
      }),
    );
    expect(String(failure.message)).toBe(
      "Speech synthesis failed: Text must be 4096 characters or fewer.",
    );
  });

  it("summarizes Cloudflare HTML error pages instead of leaking HTML markup", async () => {
    const html =
      "<!doctype html><html><head><title>Attention Required! | Cloudflare</title></head><body>blocked</body></html>";
    const extracted = await extractTtsProviderErrorMessage(
      "NanoGPT",
      403,
      new Headers({ "cf-ray": "abc123" }),
      html,
    );
    expect(extracted).toContain("NanoGPT edge returned 403");
    expect(extracted).toContain("cf-ray abc123");
    expect(extracted).not.toContain("<html");
  });

  it("classifies status codes, Retry-After, and network errors accurately", () => {
    expect(isRetryableTtsStatus(429)).toBe(true);
    expect(isRetryableTtsStatus(500)).toBe(true);
    expect(isRetryableTtsStatus(503)).toBe(true);
    expect(isRetryableTtsStatus(400)).toBe(false);
    expect(isRetryableTtsStatus(401)).toBe(false);

    expect(parseRetryAfterMs(new Headers({ "retry-after": "2" }))).toBe(2000);
    expect(parseRetryAfterMs(new Headers({ "retry-after": "120" }))).toBe(120_000);
    expect(parseRetryAfterMs(new Headers({ "retry-after": "0" }))).toBe(0);
    expect(
      parseRetryAfterMs(
        new Headers({ "retry-after": "Sun, 13 Dec 2026 12:00:12 GMT" }),
        Date.UTC(2026, 11, 13, 12),
      ),
    ).toBe(12_000);
    expect(parseRetryAfterMs(new Headers())).toBeNull();

    expect(isRetryableTtsNetworkError(new Error("fetch failed"))).toBe(true);
    expect(isRetryableTtsNetworkError(new Error("Connect Timeout Error"))).toBe(
      true,
    );
    expect(
      isRetryableTtsNetworkError(new DOMException("", "TimeoutError")),
    ).toBe(true);
    const codedError = Object.assign(new Error(""), { code: "ECONNRESET" });
    expect(isRetryableTtsNetworkError(codedError)).toBe(true);
    const wrappedError = new Error("", {
      cause: Object.assign(new Error(""), { code: "ETIMEDOUT" }),
    });
    expect(isRetryableTtsNetworkError(wrappedError)).toBe(true);
    const abort = new Error("Aborted");
    abort.name = "AbortError";
    expect(isRetryableTtsNetworkError(abort)).toBe(false);
    const abortedCause = new Error("", {
      cause: new DOMException("", "AbortError"),
    });
    expect(isRetryableTtsNetworkError(abortedCause)).toBe(false);
  });
});
