import { APICallError, type generateText, RetryError } from "ai";
import { describe, expect, mock, spyOn, test } from "bun:test";
import { toolCancelledError } from "next-vibe/execute-tool/tool-cancel";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";

import {
  type ImageVisionModelOption,
  imageVisionModelOptions,
} from "../../vision-models";
import {
  clearRouteStalls,
  recordProviderAccountHold,
  recordRouteStall,
} from "../../providers/routing/route-stall-breaker";
import { AbortReason, StreamAbortError } from "../run-state/constants";
import { describeWithVisionFallback } from "./vision-describe";

type GenerateResult = Awaited<ReturnType<typeof generateText>>;

const logger = createEndpointLogger(false, "en-US");
const primary = imageVisionModelOptions[0];
const fallback = imageVisionModelOptions.find((m) => m.id !== primary?.id);

function fakeResult(
  text: string,
  finishReason: string,
  rawFinishReason?: string,
): GenerateResult {
  const partial: Pick<
    GenerateResult,
    "text" | "finishReason" | "rawFinishReason"
  > = {
    text,
    finishReason: finishReason as GenerateResult["finishReason"],
    rawFinishReason,
  };
  return partial as GenerateResult;
}

describe("describeWithVisionFallback", () => {
  test.each([false, true])("stops on an OpenAI policy refusal (HTTP error: %s)", async (httpError) => {
    const resolveFallback = mock(() => fallback!);
    const refusal = new APICallError({
      message: "Blocked by safety filters.",
      url: "https://provider.example.test/vision",
      statusCode: 400,
      requestBodyValues: {},
      responseBody: JSON.stringify({ error: { code: "content_policy_violation" } }),
    });
    const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
      model: { ...primary!, provider: "openAI" },
      mediaSource: "storage-file",
      resolveFallback,
      run: () => httpError
        ? Promise.reject(refusal)
        : Promise.resolve(fakeResult("", "content-filter")),
      logger,
      logTag: "[Test]",
    });
    expect(outcome).toMatchObject({ ok: false, contentRefused: true });
    expect(resolveFallback).not.toHaveBeenCalled();
  });

  test("a refusal on the primary model falls back once", async () => {
    const calls: string[] = [];
    const warn = mock(logger.warn);
    const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
      model: primary!,
      mediaSource: "remote-url",
      mediaContext: {
        remoteHost: "example.test",
        urlExt: "png",
        mimeType: "image/png",
      },
      resolveFallback: () => fallback!,
      run: async (model) => {
        calls.push(model.id);
        return model.id === primary!.id
          ? fakeResult("I'm sorry, I can't describe this image.", "stop")
          : fakeResult("A red bicycle leaning on a brick wall.", "stop");
      },
      logger: { ...logger, warn },
      logTag: "[Test]",
    });
    expect(warn).toHaveBeenCalledWith(
      "[Test] Vision model refused, fallback model answered",
      expect.objectContaining({
        recovered: true,
        remoteHost: "example.test",
        urlExt: "png",
        mimeType: "image/png",
        visionAttempt: expect.objectContaining({ isFallback: false }),
      }),
    );
    expect(calls).toEqual([primary!.id, fallback!.id]);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) {
      expect(outcome.model.id).toBe(fallback!.id);
    }
  });

  test("an empty answer keeps the provider's own finish reason behind 'other'", async () => {
    // Prod 2026-12-16 ApIFre89: OpenRouter qwen3.8-flash, empty, finishReason other.
    const error = mock<typeof logger.error>();
    await describeWithVisionFallback<ImageVisionModelOption>({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => fallback!,
      run: async (model) =>
        model.id === primary!.id
          ? fakeResult("", "other", "error")
          : fakeResult(
              "A red bicycle leaning on a brick wall.",
              "stop",
              "stop",
            ),
      logger: { ...logger, error },
      logTag: "[Test]",
    });
    // An empty answer with the provider's "error" finish is a failed call,
    // not a refusal (prod 2026-12-20 KZx7kLqa).
    expect(error).toHaveBeenCalledWith(
      "[Test] Vision model failed, fallback model answered",
      expect.objectContaining({
        visionAttempt: expect.objectContaining({
          finishReason: "other",
          rawFinishReason: "error",
          outputEmpty: true,
        }),
      }),
    );
  });

  test("an error finish on every model is a provider failure, never a content refusal", async () => {
    const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => fallback!,
      run: async () => fakeResult("", "other", "error"),
      logger: {
        ...logger,
        warn: mock(logger.warn),
        error: mock<typeof logger.error>(),
      },
      logTag: "[Test]",
    });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.contentRefused).toBeUndefined();
      expect(outcome.reason).toContain(
        "provider error (empty output, finishReason=error)",
      );
    }
  });

  test.each([
    { finishReason: "stop", attemptOutcome: "provider-error", contentRefused: undefined },
    { finishReason: "content-filter", attemptOutcome: "unusable-output", contentRefused: true },
  ])("separates reasoning-only output from moderation for $finishReason", async ({
    finishReason,
    attemptOutcome,
    contentRefused,
  }) => {
    const outcome = await describeWithVisionFallback({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: async () => ({
        ...fakeResult("", finishReason),
        reasoningText: "fixture reasoning",
      }),
      logger: { ...logger, error: mock<typeof logger.error>() },
      logTag: "[DescribeVideo]",
    });

    expect(outcome).toMatchObject({
      ok: false,
      failedAttempts: [{ outcome: attemptOutcome, outputEmpty: true }],
    });
    if (!outcome.ok) {
      expect(outcome.contentRefused).toBe(contentRefused);
    }
  });

  test("keeps a single provider failure receipt when the caller tries still frames", async () => {
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const outcome = await describeWithVisionFallback({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: async () => fakeResult("", "other", "error"),
      logger: { ...logger, warn, error },
      logTag: "[DescribeVideo]",
      continuesWith: "still frames",
    });

    expect(outcome).toMatchObject({ ok: false });
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[DescribeVideo] Vision model failed",
      expect.objectContaining({
        continuesWith: "still frames",
        occurrenceEvidence: expect.objectContaining({
          outcome: "provider-error",
          recovered: false,
        }),
        visionAttempt: expect.objectContaining({
          rawFinishReason: "error",
          outputEmpty: true,
        }),
      }),
    );
  });

  test("records the terminal provider receipt once when a single audio attempt rejects the payload", async () => {
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const outcome = await describeWithVisionFallback({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: () =>
        Promise.reject(
          new APICallError({
            message: "Payload Too Large",
            url: "https://provider.example.test/audio",
            requestBodyValues: {},
            statusCode: 413,
            responseHeaders: { "x-generation-id": "gen-audio-payload" },
            isRetryable: false,
          }),
        ),
      logger: { ...logger, warn, error },
      logTag: "[DescribeAudio]",
    });

    expect(outcome).toMatchObject({
      ok: false,
      payloadTooLarge: true,
      failedAttempts: [
        {
          requestId: "gen-audio-payload",
          upstreamStatus: 413,
          failureStage: "generation",
        },
      ],
    });
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[DescribeAudio] Vision model failed",
      expect.objectContaining({
        mediaSource: "storage-file",
        terminal: true,
        visionAttempt: expect.objectContaining({
          requestId: "gen-audio-payload",
          upstreamStatus: 413,
          upstreamRetryable: false,
        }),
      }),
    );
  });

  test("records an empty Describe Video frames output limit once without labeling it a policy refusal", async () => {
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const outcome = await describeWithVisionFallback({
      model: primary!,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: async () => ({
        ...fakeResult("", "length"),
        response: {
          id: "gen-frames-length-fixture",
          timestamp: new Date(0),
          modelId: primary!.providerModel,
          messages: [],
        },
      }),
      logger: { ...logger, warn, error },
      logTag: "[DescribeVideo] Frames",
    });
    expect(outcome).toMatchObject({ ok: false });
    if (!outcome.ok) {
      expect(outcome.contentRefused).toBeUndefined();
    }
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[DescribeVideo] Frames Vision model failed",
      expect.objectContaining({
        terminal: true,
        occurrenceEvidence: expect.objectContaining({
          requestId: "gen-frames-length-fixture",
          finishReason: "length",
          outcome: "provider-error",
          terminal: true,
        }),
        visionAttempt: expect.objectContaining({
          requestId: "gen-frames-length-fixture",
          outputEmpty: true,
          finishReason: "length",
        }),
      }),
    );
  });

  test("a moderation error falls back; both failing returns the reasons", async () => {
    const warn = mock(logger.warn);
    const error = mock<typeof logger.error>();
    const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
      model: primary!,
      mediaSource: "remote-url",
      readMediaDownload: () => ({
        disposition: "downloaded",
        status: 200,
        requestedMimeType: "video/mp4",
      }),
      resolveFallback: () => fallback!,
      run: async (model) => {
        if (model.id === primary!.id) {
          return Promise.reject(
            new APICallError({
              message: "PROHIBITED_CONTENT: private attachment context",
              url: "https://provider.example.test/vision",
              requestBodyValues: {},
              statusCode: 400,
              responseHeaders: { "x-generation-id": "gen-refused" },
              isRetryable: false,
            }),
          );
        }
        return fakeResult("", "content-filter");
      },
      logger: { ...logger, warn, error },
      logTag: "[Test]",
    });
    expect(warn).toHaveBeenCalledWith(
      "[Test] Vision model refused by provider moderation",
      expect.objectContaining({
        mediaSource: "remote-url",
        error: "blocked by provider content filter",
        visionAttempt: expect.objectContaining({
          apiProvider: primary!.apiProvider,
          providerModel: primary!.providerModel,
          isFallback: false,
          requestId: "gen-refused",
          mediaDownload: {
            disposition: "downloaded",
            status: 200,
            requestedMimeType: "video/mp4",
          },
        }),
      }),
    );
    expect(error).toHaveBeenCalledWith(
      "[Test] No vision model produced a description",
      expect.objectContaining({
        visionAttempt: {
          attemptedModels: [primary!.id, fallback!.id],
          failedAttempts: [
            {
              apiProvider: primary!.apiProvider,
              providerModel: primary!.providerModel,
              isFallback: false,
              outcome: "moderation",
              requestId: "gen-refused",
              upstreamStatus: 400,
              upstreamRetryable: false,
              sdkAttemptCount: undefined,
              errorName: "AI_APICallError",
              failureStage: "generation",
            },
            {
              apiProvider: fallback!.apiProvider,
              providerModel: fallback!.providerModel,
              isFallback: true,
              outcome: "unusable-output",
              failureStage: "description-result",
              finishReason: "content-filter",
              outputEmpty: true,
            },
          ],
        },
      }),
    );
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) {
      expect(outcome.reason).toContain("blocked by provider content filter");
      expect(outcome.reason).not.toContain("private attachment context");
      expect(outcome.reason).toContain(fallback!.id);
    }
  });

  test("no fallback available returns the primary reason", async () => {
    const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
      model: primary!,
      mediaSource: "remote-url",
      resolveFallback: () => null,
      run: async () => fakeResult("", "stop"),
      logger,
      logTag: "[Test]",
    });
    expect(outcome.ok).toBe(false);
  });

  test("a slow primary attempt is never cut by a timer of ours (prod 12-17 FbsP/el0e)", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    const timeout = spyOn(AbortSignal, "timeout");
    const resolveFallback = mock(() => fallback);
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const caller = new AbortController();
    try {
      const outcome = await describeWithVisionFallback({
        model: primary,
        mediaSource: "storage-file",
        resolveFallback,
        callerSignal: caller.signal,
        run: async (model, signal) => {
          expect(model.id).toBe(primary.id);
          // The caller's own signal, nothing layered on top of it.
          expect(signal).toBe(caller.signal);
          // The provider is still working: no deadline may fire meanwhile.
          await Bun.sleep(40);
          expect(signal?.aborted).toBe(false);
          return fakeResult("Red bicycle.", "stop");
        },
        logger: { ...logger, warn, error },
        logTag: "[Test]",
      });
      expect(outcome).toMatchObject({ ok: true, text: "Red bicycle." });
      expect(timeout).not.toHaveBeenCalled();
      expect(resolveFallback).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      timeout.mockRestore();
    }
  });

  test("a dead provider connection fails over to the fallback model", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    const modelIds: string[] = [];
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const socketClosed = new APICallError({
      message:
        "Cannot connect to API: The socket connection was closed unexpectedly.",
      url: "https://provider.example.test/vision",
      requestBodyValues: {},
      isRetryable: true,
      cause: Object.assign(new Error("socket closed"), { code: "ECONNRESET" }),
    });
    const outcome = await describeWithVisionFallback({
      model: primary,
      mediaSource: "storage-file",
      resolveFallback: () => fallback,
      callerSignal: new AbortController().signal,
      run: (model) => {
        modelIds.push(model.id);
        return model.id === primary.id
          ? Promise.reject(socketClosed)
          : Promise.resolve(fakeResult("Red bicycle.", "stop"));
      },
      logger: { ...logger, warn, error },
      logTag: "[Test]",
    });
    expect(outcome).toMatchObject({ ok: true, text: "Red bicycle." });
    expect(modelIds).toEqual([primary.id, fallback.id]);
    // One failover, one row: a provider error, marked recovered.
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[Test] Vision model failed, fallback model answered",
      expect.objectContaining({
        recovered: true,
        failover: expect.objectContaining({
          fallbackModelId: fallback.id,
          failedOutcome: "provider-error",
        }),
        visionAttempt: expect.objectContaining({
          endReason: undefined,
          upstreamRetryable: true,
          errorName: "AI_APICallError",
          transportErrorCode: "ECONNRESET",
        }),
        occurrenceEvidence: expect.objectContaining({
          recovered: true,
          transportErrorCode: "ECONNRESET",
        }),
      }),
    );
  });

  test("a provider error the fallback recovers is one error row (prod 12-15 3Gq1wV + vuBtrd)", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const info = mock<typeof logger.info>();
    const sdkFailure = new RetryError({
      message: "Model is temporarily overloaded.",
      reason: "maxRetriesExceeded",
      errors: [
        new Error("Initial vision attempt failed."),
        new APICallError({
          message: "Model is temporarily overloaded.",
          url: "https://provider.example.test/vision",
          requestBodyValues: {},
          statusCode: 503,
          isRetryable: true,
          responseHeaders: {
            "x-request-id": "fixture-primary-receipt",
            "cf-ray": "fixture-primary-edge",
            date: "Wed, 01 Jan 2025 12:00:00 GMT",
          },
        }),
      ],
    });
    const outcome = await describeWithVisionFallback({
      model: primary,
      mediaSource: "storage-file",
      mediaContext: { mimeType: "image/gif" },
      resolveFallback: () => fallback,
      run: (model) =>
        model.id === primary.id
          ? Promise.reject(sdkFailure)
          : Promise.resolve({
              ...fakeResult("A cat.", "stop"),
              response: {
                id: "fixture-fallback-receipt",
                timestamp: new Date(0),
                modelId: fallback.providerModel,
                messages: [],
              },
            }),
      logger: { ...logger, warn, error, info },
      logTag: "[DescribeImage]",
    });
    expect(outcome).toMatchObject({ ok: true, text: "A cat." });
    expect(warn).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[DescribeImage] Vision model failed, fallback model answered",
      expect.objectContaining({
        modelId: primary.id,
        mimeType: "image/gif",
        recovered: true,
        error: "Model is temporarily overloaded.",
        visionAttempt: expect.objectContaining({
          sdkAttemptCount: 2,
          upstreamStatus: 503,
          upstreamRetryable: true,
          requestId: "fixture-primary-receipt",
          edgeRequestId: "fixture-primary-edge",
          providerResponseDate: "2025-01-01T12:00:00.000Z",
        }),
        failover: expect.objectContaining({
          fallbackModelId: fallback.id,
          fallbackProvider: fallback.apiProvider,
          failedOutcome: "provider-error",
          fallbackRequestId: "fixture-fallback-receipt",
        }),
      }),
    );
  });

  test("a refusal the fallback recovers stays a warning, marked recovered", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    await describeWithVisionFallback({
      model: primary,
      mediaSource: "storage-file",
      resolveFallback: () => fallback,
      run: (model) =>
        Promise.resolve(
          model.id === primary.id
            ? fakeResult("I'm sorry, I can't describe this image.", "stop")
            : fakeResult("A cat.", "stop"),
        ),
      logger: { ...logger, warn, error },
      logTag: "[Test]",
    });
    expect(error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[Test] Vision model refused, fallback model answered",
      expect.objectContaining({
        recovered: true,
        failover: expect.objectContaining({ failedOutcome: "unusable-output" }),
      }),
    );
  });

  test("a sole unusable description has one terminal failure with the supplier receipt", async () => {
    if (!primary) {
      expect.unreachable("expected a vision route");
    }
    const warn = mock<typeof logger.warn>();
    const error = mock<typeof logger.error>();
    const result = fakeResult(
      "I'm sorry, I can't describe this audio.",
      "stop",
    );
    const outcome = await describeWithVisionFallback({
      model: primary,
      mediaSource: "storage-file",
      resolveFallback: () => null,
      run: () =>
        Promise.resolve({
          ...result,
          response: { ...result.response, id: "fixture-sole-refusal" },
        }),
      logger: { ...logger, warn, error },
      logTag: "[Test]",
    });

    expect(outcome).toMatchObject({ ok: false, contentRefused: true });
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[Test] Vision model refused",
      expect.objectContaining({
        terminal: true,
        visionAttempt: expect.objectContaining({
          apiProvider: primary.apiProvider,
          providerModel: primary.providerModel,
          requestId: "fixture-sole-refusal",
          finishReason: "stop",
          outputEmpty: false,
        }),
      }),
    );
  });

  test.each([
    ApiProvider.NANO_GPT,
    ApiProvider.OPENROUTER,
    ApiProvider.VENICE_AI,
  ])(
    "counts a user Stop on the primary %s description without starting fallback",
    async (apiProvider) => {
      if (!primary) {
        expect.unreachable("expected a vision route");
      }
      const caller = new AbortController();
      const resolveFallback = mock(() => null);
      const warn = mock<typeof logger.warn>();
      const info = mock<typeof logger.info>();
      const abort = new StreamAbortError(
        AbortReason.USER_CANCELLED,
        undefined,
        "cancel-request",
      );
      const outcome = await describeWithVisionFallback({
        model: { ...primary, apiProvider },
        mediaSource: "storage-file",
        resolveFallback,
        callerSignal: caller.signal,
        run: (_model, signal) => {
          caller.abort(abort);
          expect(signal?.reason).toBe(abort);
          return Promise.reject(new DOMException("Stopped", "AbortError"));
        },
        logger: { ...logger, info, warn },
        logTag: "[DescribeImage]",
      });

      expect(outcome).toEqual({
        ok: false,
        reason: "Vision description cancelled",
        cancelledByUser: true,
      });
      expect(resolveFallback).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.VISION_DESCRIPTION_USER_CANCELLED,
        expect.objectContaining({
          visionAttempt: expect.objectContaining({
            endReason: "caller-cancelled",
          }),
        }),
      );
    },
  );

  test("keeps the primary supplier failure when the user stops the fallback", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    const caller = new AbortController();
    const warn = mock<typeof logger.warn>();
    const info = mock<typeof logger.info>();
    const providerError = new APICallError({
      message: "Bad gateway",
      url: "https://provider.example.test/vision",
      requestBodyValues: {},
      statusCode: 502,
      responseHeaders: { "x-request-id": "primary-vision-receipt" },
    });
    const outcome = await describeWithVisionFallback({
      model: primary,
      mediaSource: "storage-file",
      resolveFallback: () => fallback,
      callerSignal: caller.signal,
      run: (model) => {
        if (model.id === primary.id) {
          return Promise.reject(providerError);
        }
        caller.abort(
          new StreamAbortError(
            AbortReason.USER_CANCELLED,
            undefined,
            "local-request",
          ),
        );
        return Promise.reject(new DOMException("Stopped", "AbortError"));
      },
      logger: { ...logger, info, warn },
      logTag: "[DescribeImage]",
    });

    expect(outcome).toMatchObject({ ok: false, cancelledByUser: true });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[DescribeImage] Vision model failed",
      expect.objectContaining({
        visionAttempt: expect.objectContaining({
          isFallback: false,
          upstreamStatus: 502,
          requestId: "primary-vision-receipt",
        }),
      }),
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.VISION_DESCRIPTION_USER_CANCELLED,
      expect.objectContaining({
        visionAttempt: expect.objectContaining({
          isFallback: true,
          endReason: "caller-cancelled",
        }),
      }),
    );
  });

  for (const abort of [
    new StreamAbortError(AbortReason.SUPERSEDED, undefined, "replacement"),
    new StreamAbortError(
      AbortReason.USER_CANCELLED,
      undefined,
      "local-request",
    ),
  ]) {
    test(`counts a ${abort.cancelSource ?? ""} stop as the user's, not a failed model`, async () => {
      if (!primary) {
        expect.unreachable("expected a vision route");
      }
      const caller = new AbortController();
      const warn = mock<typeof logger.warn>();
      const info = mock<typeof logger.info>();
      const outcome = await describeWithVisionFallback({
        model: { ...primary, apiProvider: ApiProvider.NANO_GPT },
        mediaSource: "storage-file",
        resolveFallback: () => null,
        callerSignal: caller.signal,
        run: () => {
          caller.abort(abort);
          return Promise.reject(abort);
        },
        logger: { ...logger, info, warn },
        logTag: "[DescribeImage]",
      });
      expect(outcome).toEqual({
        ok: false,
        reason: "Vision description cancelled",
        cancelledByUser: true,
      });
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.VISION_DESCRIPTION_USER_CANCELLED,
        expect.objectContaining({
          visionAttempt: expect.objectContaining({
            abortReason: abort.reason,
            cancelSource: abort.cancelSource,
          }),
        }),
      );
    });
  }

  test("counts the user's per-call Stop on the describe tool as the user's (prod 12-14 GHz8AF)", async () => {
    if (!primary) {
      expect.unreachable("expected a vision route");
    }
    const caller = new AbortController();
    const cancel = toolCancelledError();
    const warn = mock<typeof logger.warn>();
    const info = mock<typeof logger.info>();
    const outcome = await describeWithVisionFallback({
      model: { ...primary, apiProvider: ApiProvider.NANO_GPT },
      mediaSource: "storage-file",
      resolveFallback: () => null,
      callerSignal: caller.signal,
      run: () => {
        caller.abort(cancel);
        return Promise.reject(cancel);
      },
      logger: { ...logger, info, warn },
      logTag: "[DescribeImage]",
    });
    expect(outcome).toEqual({
      ok: false,
      reason: "Vision description cancelled",
      cancelledByUser: true,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.VISION_DESCRIPTION_USER_CANCELLED,
      expect.anything(),
    );
  });

  test("a stop the user did not make keeps the warning and names its reason", async () => {
    if (!primary) {
      expect.unreachable("expected a vision route");
    }
    const caller = new AbortController();
    const warn = mock<typeof logger.warn>();
    const abort = new StreamAbortError(AbortReason.LOOP_STOP);
    const outcome = await describeWithVisionFallback({
      model: { ...primary, apiProvider: ApiProvider.NANO_GPT },
      mediaSource: "storage-file",
      resolveFallback: () => null,
      callerSignal: caller.signal,
      run: () => {
        caller.abort(abort);
        return Promise.reject(abort);
      },
      logger: { ...logger, warn },
      logTag: "[DescribeImage]",
    });
    expect(outcome).toEqual({
      ok: false,
      reason: "Vision description cancelled",
    });
    expect(warn).toHaveBeenCalledWith(
      "[DescribeImage] Vision model failed",
      expect.objectContaining({
        visionAttempt: expect.objectContaining({
          endReason: "caller-cancelled",
          abortReason: AbortReason.LOOP_STOP,
        }),
      }),
    );
  });

  test("a caller cancellation ends the description without starting fallback", async () => {
    if (!primary) {
      expect.unreachable("expected a vision route");
    }
    const caller = new AbortController();
    const resolveFallback = mock(() => null);
    const warn = mock<typeof logger.warn>();
    const outcome = await describeWithVisionFallback({
      model: primary,
      mediaSource: "inline-upload",
      resolveFallback,
      callerSignal: caller.signal,
      run: (model, signal) => {
        expect(model.id).toBe(primary.id);
        caller.abort();
        expect(signal?.aborted).toBe(true);
        return Promise.reject(new Error("Cancelled fixture"));
      },
      logger: { ...logger, warn },
      logTag: "[Test]",
    });
    expect(outcome).toEqual({
      ok: false,
      reason: "Vision description cancelled",
    });
    expect(resolveFallback).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[Test] Vision model failed",
      expect.objectContaining({
        visionAttempt: expect.objectContaining({
          endReason: "caller-cancelled",
        }),
      }),
    );
  });
});

describe("describeWithVisionFallback during a provider account hold", () => {
  test("the held primary is skipped to the fallback without a failed attempt (prod JpRS50/O3VCLx 12-08)", async () => {
    clearRouteStalls();
    recordProviderAccountHold(primary!.apiProvider, {
      reason: "insufficient-balance",
      until: Date.now() + 60_000,
      refusal: {
        status: 402,
        statusText: "Payment Required",
        body: "{}",
        contentType: "application/json",
      },
    });
    try {
      const calls: string[] = [];
      const warn = mock(logger.warn);
      const info = mock(logger.info);
      const outcome = await describeWithVisionFallback<ImageVisionModelOption>({
        model: primary!,
        mediaSource: "storage-file",
        resolveFallback: () => fallback!,
        run: async (model) => {
          calls.push(model.id);
          return fakeResult("A red bicycle leaning on a brick wall.", "stop");
        },
        logger: { ...logger, warn, info },
        logTag: "[Test]",
      });
      expect(calls).toEqual([fallback!.id]);
      expect(outcome.ok && outcome.model.id).toBe(fallback!.id);
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
        expect.objectContaining({
          source: "vision-describe",
          skippedModelId: primary!.id,
          holdReason: "insufficient-balance",
        }),
      );
    } finally {
      clearRouteStalls();
    }
  });
});

describe("describeWithVisionFallback on a stalled route", () => {
  test("a route held after an overload is skipped to the fallback without another call (prod 12-15 3Gq1wV)", async () => {
    if (!primary || !fallback) {
      expect.unreachable("expected two vision routes");
    }
    clearRouteStalls();
    recordRouteStall(primary.apiProvider, primary.providerModel, {
      kind: "busy-on-retry",
    });
    try {
      const calls: string[] = [];
      const warn = mock<typeof logger.warn>();
      const error = mock<typeof logger.error>();
      const info = mock<typeof logger.info>();
      const outcome = await describeWithVisionFallback({
        model: primary,
        mediaSource: "storage-file",
        resolveFallback: () => fallback,
        run: (model) => {
          calls.push(model.id);
          return Promise.resolve(fakeResult("A cat.", "stop"));
        },
        logger: { ...logger, warn, error, info },
        logTag: "[Test]",
      });
      expect(calls).toEqual([fallback.id]);
      expect(outcome.ok && outcome.model.id).toBe(fallback.id);
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[Test] Skipping stalled vision route",
        expect.objectContaining({
          stalledModelId: primary.id,
          fallbackModelId: fallback.id,
        }),
      );
    } finally {
      clearRouteStalls();
    }
  });
});
