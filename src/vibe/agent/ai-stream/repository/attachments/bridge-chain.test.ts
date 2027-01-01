import { describe, expect, type Mock, spyOn, test } from "bun:test";
import type { LanguageModelV4CallOptions } from "@ai-sdk/provider";
import type { generateText } from "ai";
import { APICallError, JSONParseError } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import { CreditRepository } from "@/credits/repository";

import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { getEnvAvailability } from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import { scopedTranslation as sttScopedTranslation } from "../../../media/speech-to-text/i18n";
import { SttModelId } from "../../../media/speech-to-text/models";
import {
  SpeechToTextRepository,
  type SttTranscription,
} from "../../../media/speech-to-text/repository";
import { ContentLevel, ModelSelectionType } from "../../../skills/enum";
import {
  clearRouteStalls,
  recordProviderAccountHold,
  recordRouteStall,
} from "../../providers/routing/route-stall-breaker";
import { PROVIDER_FAILURE_LOGGED_HEADER } from "../../providers/wire/provider-failure-receipt";
import { AudioAttachmentMode } from "../../stream/audio-attachment-mode";
import {
  audioVisionModelOptions,
  ImageVisionModelId,
  imageVisionModelOptions,
  VideoVisionModelId,
  videoVisionModelOptions,
} from "../../vision-models";
import * as visionModels from "../../vision-models";
import { attachmentPartOptions } from "../context/bridged-attachment";
import { ProviderFactory } from "../model-choice/infra";
import { MessageDbWriter } from "../messages/message-db-writer";
import { ModalityResolver } from "../model-choice/modality-resolver";
import {
  attemptBridgeModel,
  BridgeCall,
  type BridgeAttemptOutcome,
  type BridgeAttemptRecord,
  describeBridgeResponse,
  formatSttTranscript,
  getBridgeFailReason,
  isBridgeFail,
  resolveVideoBridgeModel,
  retriesSameModel,
  runBridgeChain,
} from "./bridge-call";
import {
  measureBridgeProviderTime,
  type BridgeProviderTimeMeter,
} from "./bridge-provider-time";

test("a request error retries once on the same model, a parent stop never", () => {
  expect(retriesSameModel(0, "provider-or-sdk")).toBe(true);
  expect(retriesSameModel(1, "provider-or-sdk")).toBe(false);
  expect(retriesSameModel(0, "parent-stream")).toBe(false);
});

test("the bridge falls back on a provider rate limit or non-retryable response", () => {
  expect(
    retriesSameModel(0, "provider-or-sdk", {
      statusCode: 429,
      isRetryable: true,
    }),
  ).toBe(false);
  expect(
    retriesSameModel(0, "provider-or-sdk", {
      statusCode: 429,
      isRetryable: false,
    }),
  ).toBe(false);
  expect(
    retriesSameModel(0, "provider-or-sdk", {
      statusCode: 400,
      isRetryable: false,
    }),
  ).toBe(false);
  expect(
    retriesSameModel(0, "provider-or-sdk", {
      statusCode: 502,
      isRetryable: true,
    }),
  ).toBe(true);
});

test("records a markup response rejected by the JSON decoder without its content", () => {
  const body = "<html>Fixture gateway response</html>";
  const error = new APICallError({
    message: "Invalid JSON response",
    url: "https://example.test/",
    requestBodyValues: {},
    statusCode: 200,
    responseHeaders: { "content-type": "text/html; charset=utf-8" },
    responseBody: body,
    cause: new JSONParseError({ text: body, cause: new SyntaxError() }),
  });
  expect(describeBridgeResponse(error)).toEqual({
    contentType: "html",
    bodyShape: "markup",
    bodyCharacters: body.length,
    decoder: "json",
  });
});

type GenerateResult = Awaited<ReturnType<typeof generateText>>;

function model(id: VideoVisionModelId): (typeof videoVisionModelOptions)[number] {
  const option = videoVisionModelOptions.find((m) => m.id === id);
  if (!option) {
    throw new Error(`fixture model ${id} missing`);
  }
  return option;
}

const gemini = model(VideoVisionModelId.GEMINI_3_5_FLASH_LITE);
const mimo = model(VideoVisionModelId.MIMO_V2_6_FLASH);
const glm = model(VideoVisionModelId.GLM_5_3_FLASH);
const minimax = model(VideoVisionModelId.MINIMAX_M3_1_FLASH);

function okOutcome(): BridgeAttemptOutcome {
  const partial: Pick<GenerateResult, "text" | "finishReason"> = {
    text: "A long description",
    finishReason: "stop",
  };
  return {
    kind: "ok",
    requestStartedAt: Date.now(),
    result: partial as GenerateResult,
    output: "A long description",
  };
}

function loggerSpies(): {
  logger: ReturnType<typeof createEndpointLogger>;
  info: ReturnType<typeof spyOn>;
  warn: ReturnType<typeof spyOn>;
  error: ReturnType<typeof spyOn>;
} {
  const logger = createEndpointLogger(false, "en-US");
  return {
    logger,
    info: spyOn(logger, "info").mockImplementation(() => undefined),
    warn: spyOn(logger, "warn").mockImplementation(() => undefined),
    error: spyOn(logger, "error").mockImplementation(() => undefined),
  };
}

const base = {
  bridgeType: "vision" as const,
  modality: "video" as const,
  inputContext: { mediaType: "video/quicktime" },
  errorLabel: "Video vision",
};

describe("runBridgeChain", () => {
  test("a first-call success writes no row", async () => {
    const { logger, warn, error } = loggerSpies();
    const meter: BridgeProviderTimeMeter = {
      ms: 0,
      attempts: 0,
      byProvider: new Map(),
      providerReceipts: [],
    };
    const chain = await measureBridgeProviderTime(meter, () => runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => null,
      attempt: async (m, attempts: BridgeAttemptRecord[]) => {
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "ok", durationMs: 5, upstreamRequestId: "fixture-bridge-receipt", upstreamProvider: "FixtureHost" });
        return okOutcome();
      },
    }));
    expect(chain.kind).toBe("ok");
    expect(meter.providerReceipts).toEqual([{
      provider: gemini.apiProvider,
      model: gemini.id,
      elapsedMs: 5,
      requestId: "fixture-bridge-receipt",
      upstreamProvider: "FixtureHost",
      attempt: 1,
      stage: "ok",
    }]);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  test("recovery after content-refusal-only fallbacks is counted at info without warning", async () => {
    const { logger, info, warn, error } = loggerSpies();
    const fallbacks = [mimo, glm];
    const meter: BridgeProviderTimeMeter = {
      ms: 0,
      attempts: 0,
      byProvider: new Map(),
      providerReceipts: [],
    };
    let calls = 0;
    const chain = await measureBridgeProviderTime(meter, () => runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => fallbacks.shift() ?? null,
      attempt: async (m, attempts) => {
        calls++;
        if (calls <= 2) {
          attempts.push({
            modelId: m.id,
            apiProvider: m.apiProvider,
            attempt: 1,
            stage: "refusal-reply",
            durationMs: 900,
            upstreamRequestId: `fixture-refused-${calls}`,
            error: "model refused: I cannot",
          });
          return {
            kind: "fail",
            reason: "model refused: I cannot",
            failureClass: "content-refusal",
          };
        }
        attempts.push({
          modelId: m.id,
          apiProvider: m.apiProvider,
          attempt: 1,
          stage: "ok",
          durationMs: 1200,
          upstreamRequestId: "fixture-described",
        });
        return okOutcome();
      },
    }));
    expect(chain.kind === "ok" && chain.model.id).toBe(glm.id);
    expect(meter.providerReceipts).toMatchObject([
      { model: gemini.id, requestId: "fixture-refused-1", stage: "refusal-reply" },
      { model: mimo.id, requestId: "fixture-refused-2", stage: "refusal-reply" },
      { model: glm.id, requestId: "fixture-described", stage: "ok" },
    ]);
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.GAP_FILL_BRIDGE_REFUSAL_FALLBACK_RECOVERED,
      expect.objectContaining({
        outcome: "recovered",
        modelId: glm.id,
        attemptStages: [
          `${gemini.id}:refusal-reply`,
          `${mimo.id}:refusal-reply`,
          `${glm.id}:ok`,
        ],
      }),
    );
  });

  test("recovery after a provider error records the failed provider at error level", async () => {
    const { logger, info, warn, error } = loggerSpies();
    const meter: BridgeProviderTimeMeter = {
      ms: 0,
      attempts: 0,
      byProvider: new Map(),
      providerReceipts: [],
    };
    let calls = 0;
    const chain = await measureBridgeProviderTime(meter, () => runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => mimo,
      attempt: async (m, attempts) => {
        calls++;
        if (calls === 1) {
          attempts.push({
            modelId: m.id,
            apiProvider: m.apiProvider,
            attempt: 1,
            stage: "request-error",
            durationMs: 900,
            upstreamStatus: 502,
            endedBy: "provider-or-sdk",
            error: "upstream 502",
          });
          return {
            kind: "fail",
            reason: "upstream 502",
            failureClass: "provider-error",
          };
        }
        attempts.push({
          modelId: m.id,
          apiProvider: m.apiProvider,
          attempt: 1,
          stage: "ok",
          durationMs: 1200,
        });
        return okOutcome();
      },
    }));
    expect(chain.kind === "ok" && chain.model.id).toBe(mimo.id);
    expect(meter.providerReceipts).toMatchObject([
      { provider: gemini.apiProvider, elapsedMs: 900, stage: "request-error", upstreamStatus: 502, endedBy: "provider-or-sdk" },
      { provider: mimo.apiProvider, elapsedMs: 1200, stage: "ok" },
    ]);
    expect(info).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    const [message, meta] = error.mock.calls[0] ?? [];
    expect(message).toBe(
      `[GapFill] Video vision bridge recovered after failed attempts at ${gemini.apiProvider}`,
    );
    expect(meta).toMatchObject({
      outcome: "recovered",
      apiProvider: mimo.apiProvider,
      failedProviders: [gemini.apiProvider],
      attemptStages: [`${gemini.id}:request-error`, `${mimo.id}:ok`],
    });
  });

  test.each([true, false])(
    "offers the NanoGPT attempt an overload fallback only if a different provider is available (%s)",
    async (hasAlternateProvider) => {
      const { logger, error } = loggerSpies();
      const primary = { ...gemini, apiProvider: ApiProvider.NANO_GPT };
      const fallback = hasAlternateProvider
        ? { ...glm, apiProvider: ApiProvider.VENICE_AI }
        : { ...glm, apiProvider: ApiProvider.NANO_GPT };
      const chain = await runBridgeChain({
        ...base,
        logger,
        model: primary,
        resolveFallback: () => fallback,
        attempt: async (candidate, attempts, overloadFallback) => {
          if (candidate.id === primary.id) {
            expect(overloadFallback).toBe(hasAlternateProvider ? fallback : undefined);
            attempts.push({
              modelId: candidate.id,
              apiProvider: candidate.apiProvider,
              attempt: 1,
              stage: "request-error",
              durationMs: 200,
              upstreamStatus: 429,
              upstreamRetryAfterMs: 5000,
            });
            return { kind: "fail", reason: "overload", failureClass: "provider-error" };
          }
          expect(overloadFallback).toBeUndefined();
          attempts.push({
            modelId: candidate.id,
            apiProvider: candidate.apiProvider,
            attempt: 1,
            stage: "ok",
            durationMs: 600,
          });
          return okOutcome();
        },
      });
      expect(chain).toMatchObject({ kind: "ok", model: fallback });
      expect(error).toHaveBeenCalledWith(
        "[GapFill] Video vision bridge recovered after failed attempts at nano-gpt",
        expect.objectContaining({ outcome: "recovered", failedProviders: [ApiProvider.NANO_GPT] }),
      );
    },
  );

  test("explicit content refusals on every model try four models and count at info without error", async () => {
    const { logger, info, warn, error } = loggerSpies();
    const chain = [mimo, glm, minimax];
    const chainResult = await runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => chain.shift() ?? null,
      attempt: async (m, attempts) => {
        attempts.push({
          modelId: m.id,
          apiProvider: m.apiProvider,
          attempt: 1,
          stage: "provider-moderation",
          durationMs: 300,
        });
        return {
          kind: "fail",
          reason: "refused by provider moderation",
          failureClass: "content-refusal",
        };
      },
    });
    expect(chainResult.kind).toBe("fail");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.GAP_FILL_BRIDGE_CONTENT_REFUSED,
      expect.objectContaining({
        outcome: "refused",
        modelsTried: 4,
      }),
    );
  });

  test("an OpenAI moderation refusal ends the attachment bridge", async () => {
    const { logger } = loggerSpies();
    const model: typeof gemini = {
      ...gemini,
      provider: "openAI",
      apiProvider: ApiProvider.AIMLAPI,
    };
    const result = await runBridgeChain({
      ...base,
      logger,
      model,
      resolveFallback: () => mimo,
      attempt: async (route, attempts) => {
        expect(route).toBe(model);
        attempts.push({
          modelId: route.id,
          apiProvider: route.apiProvider,
          attempt: 1,
          stage: "provider-moderation",
          durationMs: 300,
        });
        return {
          kind: "fail",
          reason: "refused by provider moderation",
          failureClass: "content-refusal",
        };
      },
    });
    expect(result).toMatchObject({ kind: "fail", contentRefused: true });
  });

  test("empty-output or mixed provider-error chains keep logging an error", async () => {
    const emptyRun = loggerSpies();
    const emptyFallbacks = [mimo, glm, minimax];
    const emptyResult = await runBridgeChain({
      ...base,
      logger: emptyRun.logger,
      model: gemini,
      resolveFallback: () => emptyFallbacks.shift() ?? null,
      attempt: async (m, attempts) => {
        attempts.push({
          modelId: m.id,
          apiProvider: m.apiProvider,
          attempt: 1,
          stage: m.id === gemini.id ? "refusal-reply" : "empty-output",
          durationMs: 300,
          error: "empty description",
        });
        return {
          kind: "fail",
          reason: "empty description",
          failureClass: "content-refusal",
        };
      },
    });
    expect(emptyResult.kind).toBe("fail");
    expect(emptyRun.info).not.toHaveBeenCalled();
    expect(emptyRun.warn).not.toHaveBeenCalled();
    expect(emptyRun.error).toHaveBeenCalledTimes(1);
    expect(emptyRun.error.mock.calls[0]?.[0]).toBe(
      "[GapFill] Video vision bridge failed",
    );

    const mixedRun = loggerSpies();
    const mixedFallbacks = [mimo, glm];
    let mixedCalls = 0;
    const mixedResult = await runBridgeChain({
      ...base,
      logger: mixedRun.logger,
      model: gemini,
      resolveFallback: () => mixedFallbacks.shift() ?? null,
      attempt: async (m, attempts) => {
        mixedCalls++;
        if (mixedCalls === 1) {
          attempts.push({
            modelId: m.id,
            apiProvider: m.apiProvider,
            attempt: 1,
            stage: "refusal-reply",
            durationMs: 300,
            error: "model refused",
          });
          return {
            kind: "fail",
            reason: "model refused",
            failureClass: "content-refusal",
          };
        }
        attempts.push({
          modelId: m.id,
          apiProvider: m.apiProvider,
          attempt: 1,
          stage: "request-error",
          durationMs: 1000,
          error: "upstream 502",
        });
        return {
          kind: "fail",
          reason: "upstream 502",
          failureClass: "provider-error",
        };
      },
    });
    expect(mixedResult.kind).toBe("fail");
    expect(mixedRun.info).not.toHaveBeenCalled();
    expect(mixedRun.error).toHaveBeenCalledTimes(1);
    expect(mixedRun.error.mock.calls[0]?.[1]).toMatchObject({
      outcome: "failed",
      modelsTried: 3,
    });
  });

  test("a provider error chain stops after two models", async () => {
    const { logger, error } = loggerSpies();
    let fallbacks = 0;
    await runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => {
        fallbacks++;
        return fallbacks === 1 ? mimo : glm;
      },
      attempt: async (m, attempts) => {
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "request-error", durationMs: 10_000, error: "Connect Timeout Error" });
        return { kind: "fail", reason: "Connect Timeout Error", failureClass: "provider-error" };
      },
    });
    expect(fallbacks).toBe(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0]?.[1]).toMatchObject({ outcome: "failed", modelsTried: 2 });
  });

  test("a clean user-cancelled stream is counted at info without warning", async () => {
    const { logger, info, warn, error } = loggerSpies();
    const chain = await runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => mimo,
      attempt: async (m, attempts) => {
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "aborted", durationMs: 40, endedBy: "parent-stream", abortReason: "user_cancelled" });
        return { kind: "aborted" };
      },
    });
    expect(chain.kind).toBe("aborted");
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.GAP_FILL_BRIDGE_USER_CANCELLED,
      expect.objectContaining({ abortReason: "user_cancelled" }),
    );
  });

  test("a user stop during the refusal fallback is counted at info (prod 1NBVoQ)", async () => {
    const { logger, info, warn, error } = loggerSpies();
    let calls = 0;
    const chain = await runBridgeChain({
      ...base,
      logger,
      model: gemini,
      resolveFallback: () => mimo,
      attempt: async (m, attempts) => {
        calls++;
        if (calls === 1) {
          attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "refusal-reply", durationMs: 19_561, error: "model refused: explicit content", finishReason: "stop" });
          return { kind: "fail", reason: "model refused", failureClass: "content-refusal" };
        }
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "aborted", durationMs: 108, endedBy: "parent-stream", abortReason: "user_cancelled" });
        return { kind: "aborted" };
      },
    });
    expect(chain.kind).toBe("aborted");
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.GAP_FILL_BRIDGE_USER_CANCELLED,
      expect.objectContaining({ abortReason: "user_cancelled", modelsTried: 2 }),
    );
  });

  test("non-user aborts and aborts after earlier failures keep their warning", async () => {
    const shutdown = loggerSpies();
    const shutdownChain = await runBridgeChain({
      ...base,
      logger: shutdown.logger,
      model: gemini,
      resolveFallback: () => mimo,
      attempt: async (m, attempts) => {
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "aborted", durationMs: 40, endedBy: "parent-stream", abortReason: "server_shutdown" });
        return { kind: "aborted" };
      },
    });
    expect(shutdownChain.kind).toBe("aborted");
    expect(shutdown.info).not.toHaveBeenCalled();
    expect(shutdown.warn).toHaveBeenCalledTimes(1);
    expect(shutdown.warn.mock.calls[0]?.[1]).toMatchObject({
      abortReason: "server_shutdown",
    });

    const afterFailure = loggerSpies();
    let calls = 0;
    const afterFailureChain = await runBridgeChain({
      ...base,
      logger: afterFailure.logger,
      model: gemini,
      resolveFallback: () => mimo,
      attempt: async (m, attempts) => {
        calls++;
        if (calls === 1) {
          attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "request-error", durationMs: 250, error: "upstream 502" });
          return { kind: "fail", reason: "upstream 502", failureClass: "provider-error" };
        }
        attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "aborted", durationMs: 40, endedBy: "parent-stream", abortReason: "user_cancelled" });
        return { kind: "aborted" };
      },
    });
    expect(afterFailureChain.kind).toBe("aborted");
    expect(afterFailure.info).not.toHaveBeenCalled();
    expect(afterFailure.warn).toHaveBeenCalledTimes(1);
    expect(afterFailure.warn.mock.calls[0]?.[1]).toMatchObject({
      abortReason: "user_cancelled",
    });
  });
});

describe("resolveVideoBridgeModel", () => {
  const user: JwtPayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000003",
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.CUSTOMER],
  };

  test("a saved MiniMax video pick that cannot run is refused by name, never replaced", async () => {
    const availability = { ...(await getEnvAvailability()), openRouter: true };
    const ctx = {
      skill: null,
      favorite: {
        skillId: "default",
        voiceModelSelection: null,
        sttModelSelection: null,
        imageVisionModelSelection: null,
        videoVisionModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: minimax.id,
        },
        audioVisionModelSelection: null,
        imageGenModelSelection: null,
        musicGenModelSelection: null,
        videoGenModelSelection: null,
      },
    };
    const pick = ModalityResolver.unservableVisionPick("video", ctx, user, availability);
    // Only meaningful while MiniMax has no servable video route here.
    if (pick === null) {
      expect(resolveVideoBridgeModel(ctx, user, availability)?.id).toBe(minimax.id);
      return;
    }
    expect(pick.id).toBe(minimax.id);
    expect(resolveVideoBridgeModel(ctx, user, availability)).toBeNull();
    const reason = ModalityResolver.noVisionModelReason("video", ctx, user, availability);
    expect(reason).toContain(`${pick.name} is the picked video vision model`);
    expect(reason).toContain("not replaced by another model");
    expect(reason).toContain("Models that can describe video: ");
    expect(reason).not.toContain(`video: ${pick.name}`);
  });

  test("a saved GLM video pick is preserved even if it matches a former default", async () => {
    const availability = {
      ...(await getEnvAvailability()),
      openRouter: true,
      unbottledSystem: false,
    };
    const ctx = {
      skill: null,
      favorite: {
        skillId: "default",
        voiceModelSelection: null,
        sttModelSelection: null,
        imageVisionModelSelection: null,
        videoVisionModelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: VideoVisionModelId.GLM_5_3_FLASH,
        },
        audioVisionModelSelection: null,
        imageGenModelSelection: null,
        musicGenModelSelection: null,
        videoGenModelSelection: null,
      },
    };
    expect(
      ModalityResolver.unservableVisionPick("video", ctx, user, availability)?.id,
    ).toBe(VideoVisionModelId.GLM_5_3_FLASH);
    expect(resolveVideoBridgeModel(ctx, user, availability)).toBeNull();
  });

  test("video bridge skips the text-only GLM endpoint and keeps a ToS-stalled pick", async () => {
    clearRouteStalls();
    const availability = {
      ...(await getEnvAvailability()),
      openRouter: true,
      aimlApi: true,
    };
    const qwen = VideoVisionModelId.QWEN_3_8_FLASH;
    const noChoice = { skill: null, favorite: null };
    expect(
      ModalityResolver.resolveVideoVisionModel(noChoice, user, availability)
        ?.id,
    ).toBe(qwen);
    expect(resolveVideoBridgeModel(noChoice, user, availability)?.id).toBe(
      qwen,
    );

    recordRouteStall(gemini.apiProvider, gemini.providerModel, {
      kind: "provider-terms-refused",
    });
    try {
      expect(
        resolveVideoBridgeModel(
          {
            skill: null,
            favorite: {
              skillId: "default",
              voiceModelSelection: null,
              sttModelSelection: null,
              imageVisionModelSelection: null,
              videoVisionModelSelection: {
                selectionType: ModelSelectionType.MANUAL,
                manualModelId: VideoVisionModelId.GEMINI_3_5_FLASH_LITE,
              },
              audioVisionModelSelection: null,
              imageGenModelSelection: null,
              musicGenModelSelection: null,
              videoGenModelSelection: null,
            },
          },
          user,
          availability,
        )?.id,
        // A held route of the picked model is never swapped for another
        // model (Max 2026-12-18): it stays the pick, the chain then says it
        // failed and which models can take the video.
      ).toBe(VideoVisionModelId.GEMINI_3_5_FLASH_LITE);
    } finally {
      clearRouteStalls();
    }
  });
});

describe("runBridgeChain during a provider account hold", () => {
  test("a held provider is skipped to the fallback without an attempt or warning (prod 1wundt 12-08)", async () => {
    clearRouteStalls();
    recordProviderAccountHold(gemini.apiProvider, {
      reason: "spend-cap",
      until: Date.now() + 60_000,
      refusal: { status: 429, statusText: "Too Many Requests", body: "{}", contentType: "application/json" },
    });
    try {
      const { logger, info, warn, error } = loggerSpies();
      const attempted: string[] = [];
      const chain = await runBridgeChain({
        ...base,
        logger,
        model: gemini,
        resolveFallback: ({ tried }) => (tried.some((m) => m.id === mimo.id) ? null : mimo),
        attempt: async (m, attempts) => {
          attempted.push(m.id);
          attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "ok", durationMs: 5 });
          return okOutcome();
        },
      });
      expect(chain.kind === "ok" && chain.model.id).toBe(mimo.id);
      expect(attempted).toEqual([mimo.id]);
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.PROVIDER_ACCOUNT_HOLD_REFUSAL,
        expect.objectContaining({ source: "bridge-chain", skippedModelId: gemini.id, fallbackModelId: mimo.id, holdReason: "spend-cap" }),
      );
    } finally {
      clearRouteStalls();
    }
  });

  test("a ToS-stalled route is skipped straight to fallback without another attempt or warning", async () => {
    clearRouteStalls();
    recordRouteStall(gemini.apiProvider, gemini.providerModel, {
      kind: "provider-terms-refused",
    });
    try {
      const { logger, info, warn, error } = loggerSpies();
      const attempted: string[] = [];
      const chain = await runBridgeChain({
        ...base,
        logger,
        model: gemini,
        resolveFallback: ({ tried }) => (tried.some((m) => m.id === glm.id) ? null : glm),
        attempt: async (m, attempts) => {
          attempted.push(m.id);
          attempts.push({ modelId: m.id, apiProvider: m.apiProvider, attempt: 1, stage: "ok", durationMs: 5 });
          return okOutcome();
        },
      });
      expect(chain.kind === "ok" && chain.model.id).toBe(glm.id);
      expect(attempted).toEqual([glm.id]);
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[GapFill] Skipping stalled bridge route",
        expect.objectContaining({ stalledModelId: gemini.id, fallbackModelId: glm.id }),
      );
    } finally {
      clearRouteStalls();
    }
  });
});

describe("attemptBridgeModel (prod uNAuFp 12-15)", () => {
  function mockProvider(
    text: string,
    reasoning: string,
    calls: LanguageModelV4CallOptions[],
  ): {
    restore: () => void;
    modes: (string | undefined)[];
  } {
    const modes: (string | undefined)[] = [];
    const spy = spyOn(ProviderFactory, "getProviderForModel").mockImplementation(
      (_model, _logger, _ctx, _cache, mode) => {
        modes.push(mode);
        return {
          chat: () =>
            new MockLanguageModelV4({
              doGenerate: async (options) => {
                calls.push(options);
                return {
                  content: [
                    ...(reasoning ? [{ type: "reasoning" as const, text: reasoning }] : []),
                    { type: "text" as const, text },
                  ],
                  finishReason: { unified: "stop" as const, raw: "stop" },
                  usage: {
                    inputTokens: { total: 900, noCache: 900, cacheRead: undefined, cacheWrite: undefined },
                    outputTokens: { total: 411, text: 3, reasoning: 408 },
                  },
                  response: {
                    headers: {
                      "x-request-id": "fixture-description",
                      "cf-ray": "fixture-description-edge",
                      date: "Wed, 16 Dec 2026 23:15:52 GMT",
                    },
                  },
                  warnings: [],
                };
              },
            }),
        };
      },
    );
    return { restore: () => spy.mockRestore(), modes };
  }

  const audioPart = {
    type: "file" as const,
    data: "SUQzBAAAAAAA",
    mediaType: "audio/mpeg",
  };

  test.each([true, false])(
    "keeps a recovered bridge error only when its failed provider attempt has no receipt (%s)",
    async (providerFailureLogged) => {
      const { logger, info, error } = loggerSpies();
      const primary = { ...gemini, apiProvider: ApiProvider.NANO_GPT };
      const requestId = "fixture-refused";
      const provider = spyOn(ProviderFactory, "getProviderForModel")
        .mockImplementation(() => ({
          chat: () =>
            new MockLanguageModelV4({
              doGenerate: () =>
                Promise.reject(new APICallError({
                  message: "Provider refused the request",
                  url: "https://example.test/",
                  requestBodyValues: {},
                  statusCode: 403,
                  isRetryable: false,
                  responseHeaders: {
                    "x-request-id": requestId,
                    ...(providerFailureLogged && { [PROVIDER_FAILURE_LOGGED_HEADER]: "1" }),
                  },
                })),
            }),
        }));
      try {
        const outcome = await runBridgeChain({
          ...base,
          logger,
          model: primary,
          resolveFallback: () => mimo,
          attempt: async (candidate, attempts) => {
            if (candidate === primary) {
              return attemptBridgeModel({
                model: candidate,
                toolExecutionContext: rootlessToolExecutionContext(),
                contentPart: audioPart,
                promptText: "Describe this audio.",
                abortSignal: new AbortController().signal,
                logger,
                errorLabel: base.errorLabel,
                attempts,
                settleWireCharge: async () => undefined,
              });
            }
            attempts.push({
              modelId: candidate.id,
              apiProvider: candidate.apiProvider,
              attempt: 1,
              stage: "ok",
              durationMs: 1,
            });
            return okOutcome();
          },
        });
        expect(outcome).toMatchObject({ kind: "ok", model: mimo });
        const evidence = expect.objectContaining({
          outcome: "recovered",
          failedProviders: [ApiProvider.NANO_GPT],
          visionAttempt: expect.objectContaining({
            attempts: [
              expect.objectContaining({ upstreamRequestId: requestId }),
              expect.objectContaining({ stage: "ok" }),
            ],
          }),
        });
        if (providerFailureLogged) {
          expect(error).not.toHaveBeenCalled();
          expect(info).toHaveBeenCalledWith(
            OperationalOutcome.GAP_FILL_BRIDGE_PROVIDER_FALLBACK_RECOVERED,
            evidence,
          );
        } else {
          expect(error).toHaveBeenCalledWith(
            "[GapFill] Video vision bridge recovered after failed attempts at nano-gpt",
            evidence,
          );
        }
      } finally {
        provider.mockRestore();
      }
    },
  );

  test("requests Qwen video descriptions with thinking disabled", async () => {
    const calls: LanguageModelV4CallOptions[] = [];
    const provider = mockProvider("A short video description.", "", calls);
    try {
      const outcome = await attemptBridgeModel({
        model: model(VideoVisionModelId.QWEN_3_8_FLASH),
        toolExecutionContext: rootlessToolExecutionContext(),
        contentPart: {
          type: "file",
          data: "Zml4dHVyZQ==",
          mediaType: "video/mp4",
        },
        promptText: "Describe this video.",
        abortSignal: new AbortController().signal,
        logger: createEndpointLogger(false, defaultLocale),
        errorLabel: "Video-vision LLM",
        attempts: [],
        settleWireCharge: async () => undefined,
      });
      expect(outcome).toMatchObject({
        kind: "ok",
        output: "A short video description.",
      });
      expect(calls[0]?.providerOptions).toMatchObject({
        openrouter: { reasoning: { enabled: false } },
      });
    } finally {
      provider.restore();
    }
  });

  test("requests MiMo audio descriptions with thinking disabled", async () => {
    const calls: LanguageModelV4CallOptions[] = [];
    const provider = mockProvider("A short audio description.", "", calls);
    try {
      const outcome = await attemptBridgeModel({
        model: mimo,
        toolExecutionContext: rootlessToolExecutionContext(),
        contentPart: audioPart,
        promptText: "Describe this audio.",
        abortSignal: new AbortController().signal,
        logger: createEndpointLogger(false, defaultLocale),
        errorLabel: "Audio-vision LLM",
        attempts: [],
        settleWireCharge: async () => undefined,
      });
      expect(outcome).toMatchObject({
        kind: "ok",
        output: "A short audio description.",
      });
      expect(calls[0]?.providerOptions).toMatchObject({
        openrouter: { reasoning: { enabled: false } },
      });
    } finally {
      provider.restore();
    }
  });

  test("records the receipts and retry delays when SDK rate-limit retries fail", async () => {
    let wireRequests = 0;
    const provider = spyOn(ProviderFactory, "getProviderForModel")
      .mockImplementation(() => ({
        chat: () =>
          new MockLanguageModelV4({
            doGenerate: () => {
              wireRequests += 1;
              return Promise.reject(
                new APICallError({
                  message: "Model overloaded",
                  url: "https://example.test/",
                  requestBodyValues: {},
                  statusCode: 429,
                  isRetryable: true,
                  responseHeaders: {
                    "retry-after": "5",
                    "retry-after-ms": "1",
                    "x-request-id": `rate-fixture-${wireRequests}`,
                    "other-header": "private-provider-detail",
                  },
                }),
              );
            },
          }),
      }));
    const attempts: BridgeAttemptRecord[] = [];
    try {
      const outcome = await attemptBridgeModel({
        model: mimo,
        toolExecutionContext: rootlessToolExecutionContext(),
        contentPart: audioPart,
        promptText: "Describe this audio.",
        abortSignal: new AbortController().signal,
        logger: createEndpointLogger(false, "en-US"),
        errorLabel: "Audio-vision LLM",
        attempts,
        settleWireCharge: async () => undefined,
      });
      expect(outcome).toMatchObject({
        kind: "fail",
        failureClass: "provider-error",
      });
      expect(wireRequests).toBe(3);
      expect(attempts).toEqual([
        expect.objectContaining({
          stage: "request-error",
          upstreamStatus: 429,
          upstreamRequestId: "rate-fixture-3",
          upstreamRetryAfterMs: 1,
          sdkRetryCount: 3,
          sdkEarlierFailures: [1, 2].map((attempt) => ({
            upstreamStatus: 429,
            upstreamRequestId: `rate-fixture-${attempt}`,
            upstreamRetryAfterMs: 1,
          })),
        }),
      ]);
      expect(JSON.stringify(attempts)).not.toContain("private-provider-detail");
    } finally {
      provider.mockRestore();
    }
  });

  test("normalizes inline images before sending them to the image bridge", async () => {
    const { default: sharp } = await import("sharp");
    const avif = await sharp({
      create: {
        width: 4,
        height: 4,
        channels: 3,
        background: "blue",
      },
    })
      .avif()
      .toBuffer();
    const calls: LanguageModelV4CallOptions[] = [];
    const provider = mockProvider("A blue square.", "", calls);
    const resolveModel = spyOn(
      ModalityResolver,
      "resolveImageVisionModel",
    ).mockReturnValue(imageVisionModelOptions[0] ?? null);
    const { logger, info } = loggerSpies();
    const user: JwtPayloadType = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [UserPermissionRole.PUBLIC],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    const dbWriter = new MessageDbWriter(
      true,
      logger,
      creditsScopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      createMessagesEmitter(logger, user, {
        threadId: "00000000-0000-4000-8000-000000000002",
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      () => undefined,
      toolExecutionContext,
    );
    try {
      const meter: BridgeProviderTimeMeter = {
        ms: 0,
        attempts: 0,
        byProvider: new Map(),
        providerReceipts: [],
      };
      const inputs = {
        chatMessageId: null,
        bridgeContext: { skill: null, favorite: null },
        dbWriter,
        abortSignal: new AbortController().signal,
        logger,
        user,
        toolExecutionContext,
        locale: defaultLocale,
        availability: await getEnvAvailability(),
      };
      const output = await measureBridgeProviderTime(meter, () =>
        BridgeCall.bridgeAttachment({
          ...inputs,
          part: { type: "image", image: avif },
        }),
      );
      expect(output).toBe("A blue square.");
      expect(meter.providerReceipts).toMatchObject([{
        requestId: "fixture-description",
        requestStartedAt: expect.any(String),
        providerResponseDate: "2026-12-16T23:15:52.000Z",
        edgeRequestId: "fixture-description-edge",
      }]);
      const image = calls[0]?.prompt
        .flatMap((message) => (message.role === "user" ? message.content : []))
        .find((part) => part.type === "file");
      expect(image?.mediaType).toBe("image/png");

      const invalid = await BridgeCall.bridgeAttachment({
        ...inputs,
        part: { type: "image", image: Buffer.from("not an image") },
      });
      expect(invalid && getBridgeFailReason(invalid)).toContain("PNG or JPEG");
      expect(calls).toHaveLength(1);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.UNSUPPORTED_IMAGE_FORMAT_REJECTED,
        expect.objectContaining({ tool: "vision-bridge" }),
      );
    } finally {
      provider.restore();
      resolveModel.mockRestore();
    }
  });

  async function bridgeClip(videoAnswer: "refuse" | "fail") {
    const { spawnSync } = await import("node:child_process");
    const { mkdtempSync, readFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const path = await import("node:path");
    const dir = mkdtempSync(path.join(tmpdir(), "bridge-frames-test-"));
    const clip = path.join(dir, "clip.mp4");
    const made = spawnSync("ffmpeg", [
      "-v", "error", "-y", "-f", "lavfi",
      "-i", "testsrc=size=64x64:rate=10:duration=4",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", clip,
    ]);
    expect(made.status).toBe(0);
    const mp4 = readFileSync(clip);
    spawnSync("find", [dir, "-delete"]);

    const videoModel = videoVisionModelOptions.find((m) => m.id === VideoVisionModelId.QWEN_3_8_FLASH);
    const imageModel = imageVisionModelOptions.find((m) => m.id === ImageVisionModelId.QWEN_3_8_FLASH);
    if (!videoModel || !imageModel) {
      throw new Error("vision model options missing");
    }
    const calls: { modelId: string; video: boolean; options: LanguageModelV4CallOptions }[] = [];
    const provider = spyOn(ProviderFactory, "getProviderForModel").mockImplementation(
      (model) => ({
        chat: () =>
          new MockLanguageModelV4({
            doGenerate: async (options) => {
              const video = options.prompt
                .flatMap((message) => (message.role === "user" ? message.content : []))
                .some((part) => part.type === "file" && part.mediaType.startsWith("video/"));
              calls.push({ modelId: model.id, video, options });
              if (video && videoAnswer === "fail") {
                throw new Error("video decode failed");
              }
              return {
                content: [{
                  type: "text" as const,
                  text: video
                    ? "I'm sorry, but I can't help with that."
                    : "A colour test pattern with a counter.",
                }],
                finishReason: { unified: "stop" as const, raw: "stop" },
                usage: {
                  inputTokens: { total: 900, noCache: 900, cacheRead: undefined, cacheWrite: undefined },
                  outputTokens: { total: 20, text: 20, reasoning: undefined },
                },
                warnings: [],
              };
            },
          }),
      }),
    );
    const spies = [
      provider,
      spyOn(ModalityResolver, "resolveVideoVisionModel").mockReturnValue(videoModel),
      // No second host of the model.
      spyOn(ModalityResolver, "nextSameModelRoute").mockReturnValue(null),
      spyOn(visionModels, "filterImageVisionModels").mockReturnValue([imageModel]),
    ];
    const { logger, info, warn, error } = loggerSpies();
    const user: JwtPayloadType = {
      isPublic: true,
      leadId: "00000000-0000-4000-8000-000000000001",
      roles: [UserPermissionRole.PUBLIC],
    };
    const toolExecutionContext = rootlessToolExecutionContext();
    const dbWriter = new MessageDbWriter(
      true,
      logger,
      creditsScopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      createMessagesEmitter(logger, user, {
        threadId: "00000000-0000-4000-8000-000000000002",
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      () => undefined,
      toolExecutionContext,
    );
    try {
      const output = await BridgeCall.bridgeAttachment({
        chatMessageId: null,
        bridgeContext: { skill: null, favorite: null },
        dbWriter,
        abortSignal: new AbortController().signal,
        logger,
        user,
        toolExecutionContext,
        locale: defaultLocale,
        availability: await getEnvAvailability(),
        part: { type: "file", data: mp4, mediaType: "video/mp4" },
      });
      return { output, calls, info, warn, error, videoModel };
    } finally {
      for (const spy of spies) {
        spy.mockRestore();
      }
    }
  }

  test("a refused video names the model and is never sent to another model (prod 7aY2RLu4oXcmCSZ9)", async () => {
    const { output, calls, videoModel } = await bridgeClip("refuse");
    expect(output !== null && isBridgeFail(output)).toBe(true);
    const reason = output === null ? "" : getBridgeFailReason(output);
    expect(reason).toContain(`${videoModel.name} refused this video`);
    expect(reason).toContain("not replaced by another model");
    // Only the picked model, only the video: no frames, no other model.
    expect(calls.every((call) => call.modelId === videoModel.id && call.video)).toBe(true);
  });

  test("the evidence of a video names our own preparation beside the provider's time", async () => {
    const meter: BridgeProviderTimeMeter = {
      ms: 0,
      attempts: 0,
      byProvider: new Map(),
      providerReceipts: [],
    };
    await measureBridgeProviderTime(meter, () => bridgeClip("refuse"));
    expect(meter.videoPreparation).toMatchObject({ encodeMs: 0, encoderWaitMs: 0 });
    expect(meter.videoPreparation?.probeMs).toBeGreaterThan(0);
    expect(meter.videoPreparation?.inputBytes).toBeGreaterThan(0);
  });

  test("a video the video model fails on is described from still frames by the same model", async () => {
    const { output, calls, info, warn, error } = await bridgeClip("fail");
    expect(output).toStartWith("[Described from 6 still frames (");
    expect(output).toContain("A colour test pattern with a counter.");
    expect(calls.every((call) => call.modelId === VideoVisionModelId.QWEN_3_8_FLASH)).toBe(true);
    const frameCall = calls.find((call) => !call.video);
    const frameParts = frameCall?.options.prompt
      .flatMap((message) => (message.role === "user" ? message.content : []))
      .filter((part) => part.type === "file");
    expect(frameParts?.map((part) => part.mediaType)).toEqual(Array(6).fill("image/jpeg"));
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.VIDEO_DESCRIBED_FROM_FRAMES,
      expect.objectContaining({ source: "chat-bridge", frameCount: 6 }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining("bridge failed"),
      expect.anything(),
    );
    // The provider failure keeps its error row (12-11 rule); the frames
    // chain itself ran clean.
    expect(error).toHaveBeenCalledWith(
      "[GapFill] Video vision bridge failed",
      expect.anything(),
    );
    expect(error).not.toHaveBeenCalledWith(
      "[GapFill] Video frames vision bridge failed",
      expect.anything(),
    );
  });

  test("sends the route's output budget, waits without an attempt deadline and records why an answer was empty", async () => {
    const calls: LanguageModelV4CallOptions[] = [];
    const provider = mockProvider("  ", "The clip is a German monologue", calls);
    const parent = new AbortController();
    const attempts: BridgeAttemptRecord[] = [];
    try {
      const outcome = await attemptBridgeModel({
        model: mimo,
        toolExecutionContext: rootlessToolExecutionContext(),
        contentPart: audioPart,
        promptText: "Describe this audio.",
        abortSignal: parent.signal,
        logger: createEndpointLogger(false, "en-US"),
        errorLabel: "Audio-vision LLM",
        attempts,
        settleWireCharge: async () => undefined,
      });
      expect(outcome).toMatchObject({
        kind: "fail",
        failureClass: "provider-error",
      });
    } finally {
      provider.restore();
    }
    // Non-streaming transport without Bun's idle cut (waitForProviderResponse).
    expect(provider.modes).toEqual(["bridge"]);
    expect(calls).toHaveLength(1);
    // One source of truth: the route's catalog output limit.
    expect(mimo.maxOutputTokens).toBeGreaterThan(0);
    expect(calls[0]?.maxOutputTokens).toBe(mimo.maxOutputTokens);
    // The only abort source is the parent stream: no timeout signal of ours.
    expect(calls[0]?.abortSignal?.aborted).toBe(false);
    parent.abort("user_cancelled");
    expect(calls[0]?.abortSignal?.aborted).toBe(true);
    expect(attempts).toEqual([
      expect.objectContaining({
        stage: "empty-output",
        maxOutputTokens: mimo.maxOutputTokens,
        outputTokens: 411,
        reasoningTokens: 408,
        textChars: 2,
        reasoningChars: "The clip is a German monologue".length,
      }),
    ]);
    expect(attempts[0]).not.toHaveProperty("deadlineMs");
  });

  test("a described clip passes through with the budget", async () => {
    const calls: LanguageModelV4CallOptions[] = [];
    const provider = mockProvider("A man speaks German for 74 seconds.", "", calls);
    const attempts: BridgeAttemptRecord[] = [];
    try {
      const outcome = await attemptBridgeModel({
        model: mimo,
        toolExecutionContext: rootlessToolExecutionContext(),
        contentPart: audioPart,
        promptText: "Describe this audio.",
        abortSignal: new AbortController().signal,
        logger: createEndpointLogger(false, "en-US"),
        errorLabel: "Audio-vision LLM",
        attempts,
        settleWireCharge: async () => undefined,
      });
      expect(outcome.kind === "ok" && outcome.output).toBe(
        "A man speaks German for 74 seconds.",
      );
    } finally {
      provider.restore();
    }
    expect(attempts).toEqual([
      expect.objectContaining({ stage: "ok", maxOutputTokens: mimo.maxOutputTokens }),
    ]);
  });
});

describe("audio attachment listening choice", () => {
  const audioModel = audioVisionModelOptions[0];
  const sttT = sttScopedTranslation.scopedT(defaultLocale).t;
  const user: JwtPayloadType = {
    isPublic: false,
    id: "00000000-0000-4000-8000-000000000003",
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.CUSTOMER],
  };
  const audioPart = {
    type: "file" as const,
    mediaType: "audio/wav",
    filename: "test-voice.wav",
  };
  const transcript = (text: string): SttTranscription => ({
    text,
    creditCost: 0.4,
    provider: ApiProvider.NANO_GPT,
    sttModelId: SttModelId.WHISPER_LARGE_V3,
    confidence: undefined,
    duration: 12,
    language: "en",
    segments: undefined,
  });

  function harness(
    stt: Awaited<ReturnType<typeof SpeechToTextRepository.transcribe>>,
    bridgeText: string | null,
    bridgeCredits:
      | "available"
      | "reserved"
      | "reserved-stale"
      | "insufficient" = "available",
  ): {
    run: (
      mode?: AudioAttachmentMode | null,
      abortSignal?: AbortSignal,
      linked?: { data: URL; mediaType: string },
    ) => Promise<string | null>;
    meter: BridgeProviderTimeMeter;
    transcribe: ReturnType<typeof spyOn>;
    completed: ReturnType<typeof spyOn>;
    deduct: ReturnType<typeof spyOn>;
    reserve: Mock<typeof CreditRepository.reserveModelRequest>;
    release: ReturnType<typeof spyOn>;
    bridgeCalls: LanguageModelV4CallOptions[];
    logs: ReturnType<typeof loggerSpies>;
    restore: () => void;
  } {
    clearRouteStalls();
    const hasBridgeCredits = bridgeCredits === "available";
    const isFullyReserved =
      bridgeCredits === "reserved" || bridgeCredits === "reserved-stale";
    // A stale hold: the reply holding it stopped renewing (killed process).
    const holdIsFresh = bridgeCredits === "reserved";
    const logs = loggerSpies();
    const toolExecutionContext = rootlessToolExecutionContext();
    const dbWriter = new MessageDbWriter(
      true,
      logs.logger,
      creditsScopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      createMessagesEmitter(logs.logger, user, {
        threadId: "00000000-0000-4000-8000-000000000002",
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
      () => undefined,
      toolExecutionContext,
    );
    const started = spyOn(dbWriter, "emitGapFillStarted").mockImplementation(
      () => undefined,
    );
    const completed = spyOn(dbWriter, "emitGapFillCompleted").mockResolvedValue(
      undefined,
    );
    const deduct = spyOn(dbWriter, "deductAndEmitCredits").mockResolvedValue(
      undefined,
    );
    const reserve = spyOn(
      CreditRepository,
      "reserveModelRequest",
    ).mockResolvedValue(
      success({
        holdId: hasBridgeCredits ? "bridge-hold" : null,
        available: hasBridgeCredits ? 100 : 0,
        granted: hasBridgeCredits ? 100 : 0,
        spendable: hasBridgeCredits ? 100 : isFullyReserved ? 11.8 : 0,
        reserved: isFullyReserved ? 11.8 : 0,
        ...(isFullyReserved
          ? {
              activeHolderCount: 1,
              freshHolderCount: holdIsFresh ? 1 : 0,
              freshHeldCredits: holdIsFresh ? 11.8 : 0,
              holders: [{
                holdId: "fixture-private-hold",
                amount: 11.8,
                modelId: audioModel?.id ?? null,
                ageMs: holdIsFresh ? 2000 : 170000,
                lastRefreshAgeMs: holdIsFresh ? 2000 : 170000,
                expiresInMs: 10000,
              }],
            }
          : {}),
      }),
    );
    const release = spyOn(
      CreditRepository,
      "releaseCreditHolds",
    ).mockResolvedValue(undefined);
    const transcribe = spyOn(
      SpeechToTextRepository,
      "transcribe",
    ).mockResolvedValue(stt);
    const resolveAudio = spyOn(
      ModalityResolver,
      "resolveAudioVisionModel",
    ).mockReturnValue(audioModel ?? null);
    const bridgeCalls: LanguageModelV4CallOptions[] = [];
    const provider = spyOn(
      ProviderFactory,
      "getProviderForModel",
    ).mockImplementation(() => ({
      chat: () =>
        new MockLanguageModelV4({
          doGenerate: async (options) => {
            bridgeCalls.push(options);
            if (bridgeText === null) {
              throw new APICallError({
                message: "Upstream unavailable",
                url: "https://example.test/",
                requestBodyValues: {},
                statusCode: 400,
                isRetryable: false,
              });
            }
            return {
              content: [{ type: "text" as const, text: bridgeText }],
              finishReason: { unified: "stop" as const, raw: "stop" },
              usage: {
                inputTokens: {
                  total: 900,
                  noCache: 900,
                  cacheRead: undefined,
                  cacheWrite: undefined,
                },
                outputTokens: { total: 40, text: 40, reasoning: 0 },
              },
              warnings: [],
            };
          },
        }),
    }));
    const meter: BridgeProviderTimeMeter = {
      ms: 0,
      attempts: 0,
      byProvider: new Map(),
      providerReceipts: [],
    };
    return {
      meter,
      run: async (
        mode: AudioAttachmentMode | null = AudioAttachmentMode.WORDS,
        abortSignal = new AbortController().signal,
        linked?: { data: URL; mediaType: string },
      ) => {
        const availability = {
          ...(await getEnvAvailability()),
          openRouter: true,
        };
        const fixture = Bun.file(
          "src/generated/ai-fixtures/media/test-voice.wav",
        );
        const part = {
          ...audioPart,
          data: Buffer.from(await fixture.arrayBuffer()).toString("base64"),
          ...linked,
          providerOptions: attachmentPartOptions(
            "fixture-audio",
            false,
            mode ?? undefined,
          ),
        };
        return measureBridgeProviderTime(meter, () =>
          BridgeCall.bridgeAttachment({
            part,
            chatMessageId: "00000000-0000-4000-8000-000000000009",
            bridgeContext: { skill: null, favorite: null },
            dbWriter,
            abortSignal,
            logger: logs.logger,
            user,
            toolExecutionContext,
            locale: defaultLocale,
            availability,
          }),
        );
      },
      transcribe,
      completed,
      deduct,
      reserve,
      release,
      bridgeCalls,
      logs,
      restore: () => {
        for (const spy of [
          started,
          completed,
          deduct,
          reserve,
          release,
          transcribe,
          resolveAudio,
          provider,
        ]) {
          spy.mockRestore();
        }
      },
    };
  }

  test.each(["audio/mpeg", "video/mp4"])(
    "a linked file over the size limit (%s) calls no model and costs nothing",
    async (mediaType) => {
      const h = harness(success(transcript("never")), "never");
      const chunk = new Uint8Array(1024 * 1024);
      const live = spyOn(globalThis, "fetch").mockImplementation(
        Object.assign(
          () =>
            Promise.resolve(
              new Response(
                new ReadableStream<Uint8Array>({
                  pull(controller): void {
                    controller.enqueue(chunk);
                  },
                }),
              ),
            ),
          { preconnect: fetch.preconnect },
        ),
      );
      try {
        const result = await h.run(AudioAttachmentMode.WORDS, undefined, {
          data: new URL("https://93.184.216.34/long"),
          mediaType,
        });
        expect(result).toMatch(/larger than 29 MB.*attach the file/);
        expect(live).toHaveBeenCalledTimes(1);
        expect(h.transcribe).not.toHaveBeenCalled();
        expect(h.bridgeCalls).toEqual([]);
        expect(h.deduct).not.toHaveBeenCalled();
      } finally {
        live.mockRestore();
        h.restore();
      }
    },
  );

  test("a usable transcript goes to the chat model labelled as STT, the LLM bridge never runs", async () => {
    expect(audioModel).toBeDefined();
    const h = harness(success(transcript("We ship on Monday.")), "unused");
    try {
      const output = await h.run();
      expect(output).toBe(
        formatSttTranscript(
          "test-voice.wav",
          SttModelId.WHISPER_LARGE_V3,
          "We ship on Monday.",
        ),
      );
      expect(output).toContain('Speech transcript of "test-voice.wav"');
      expect(h.meter.textSource).toMatchObject({
        path: "stt",
        reason: "words-selected",
      });
      // Voice input's route: transcribe() checks the wallet and bills STT itself.
      expect(h.transcribe).toHaveBeenCalledTimes(1);
      expect(h.transcribe.mock.calls[0]?.[1]).toBe(user);
      expect(h.bridgeCalls).toHaveLength(0);
      // No second charge: the LLM bridge did not run.
      expect(h.deduct).not.toHaveBeenCalled();
      expect(h.completed).toHaveBeenCalledWith(
        expect.objectContaining({
          bridgeType: "stt",
          variant: expect.objectContaining({
            modelId: SttModelId.WHISPER_LARGE_V3,
            creditCost: 0.4,
            attachmentId: "fixture-audio",
            bridgeType: "stt",
          }),
        }),
      );
      expect(h.logs.error).not.toHaveBeenCalled();
    } finally {
      h.restore();
    }
  });

  test.each([
    { mode: AudioAttachmentMode.EVERYTHING, reason: "everything-selected" },
    { mode: null, reason: "default" },
  ])("audio description wins for $reason", async ({ mode, reason }) => {
    const h = harness(
      success(transcript("We ship on Monday.")),
      "Speech over traffic noise.",
    );
    try {
      expect(await h.run(mode)).toBe("Speech over traffic noise.");
      expect(h.bridgeCalls).toHaveLength(1);
      expect(h.transcribe).not.toHaveBeenCalled();
      expect(h.deduct).toHaveBeenCalledTimes(1);
      expect(h.meter.textSource).toMatchObject({
        path: "llm-bridge",
        reason,
      });
    } finally {
      h.restore();
    }
  });

  test("audio description failure falls back to the spoken words", async () => {
    const h = harness(success(transcript("We ship on Monday.")), null);
    try {
      expect(await h.run(AudioAttachmentMode.EVERYTHING)).toContain(
        "We ship on Monday.",
      );
      expect(h.bridgeCalls.length).toBeGreaterThan(0);
      expect(h.transcribe).toHaveBeenCalledTimes(1);
      expect(h.deduct).not.toHaveBeenCalled();
      expect(h.meter.textSource).toMatchObject({
        path: "stt",
        reason: "llm-bridge-failed",
      });
      // A provider error still logs at error level even when STT recovers.
      expect(h.logs.error).toHaveBeenCalledWith(
        "[GapFill] Audio-vision LLM bridge failed",
        expect.objectContaining({
          modality: "audio",
          outcome: "failed",
        }),
      );
    } finally {
      h.restore();
    }
  });

  test("empty audio description falls back to speech-to-text with a handoff warning (prod HZRvMuqPKKJAllB2)", async () => {
    const h = harness(success(transcript("We ship on Monday.")), "");
    try {
      expect(await h.run(AudioAttachmentMode.EVERYTHING)).toContain(
        "We ship on Monday.",
      );
      expect(h.bridgeCalls.length).toBeGreaterThan(0);
      expect(h.transcribe).toHaveBeenCalledTimes(1);
      expect(h.deduct).not.toHaveBeenCalled();
      expect(h.meter.textSource).toMatchObject({
        path: "stt",
        reason: "llm-bridge-failed",
      });
      expect(h.logs.warn).toHaveBeenCalledWith(
        "[GapFill] Audio-vision LLM bridge gave no description, trying speech-to-text",
        expect.objectContaining({
          modality: "audio",
          outcome: "refused",
        }),
      );
      expect(h.logs.error).not.toHaveBeenCalled();
    } finally {
      h.restore();
    }
  });

  test("an STT provider error falls back to the LLM bridge, logs an error and bills only the bridge", async () => {
    const h = harness(
      fail({
        message: sttT("post.errors.transcriptionFailed", {
          error: "upstream 502",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      "A woman speaks German over traffic noise.",
    );
    try {
      const output = await h.run();
      expect(output).toBe("A woman speaks German over traffic noise.");
      expect(h.meter.textSource).toMatchObject({
        path: "llm-bridge",
        reason: "stt-failed",
        sttFallback: "stt-failed",
      });
      expect(h.bridgeCalls).toHaveLength(1);
      expect(h.deduct).toHaveBeenCalledTimes(1);
      expect(h.deduct).toHaveBeenCalledWith(
        expect.objectContaining({
          user,
          feature: `audio-vision-bridge:${audioModel?.id}`,
          settlesHoldIds: ["bridge-hold"],
        }),
      );
      expect(h.release).not.toHaveBeenCalled();
      expect(h.logs.error).toHaveBeenCalledWith(
        "[GapFill] Audio attachment transcription failed, using the audio LLM bridge",
        expect.objectContaining({
          errorType: 500,
          fallback: "audio-vision LLM bridge",
        }),
      );
    } finally {
      h.restore();
    }
  });

  test("a fully reserved shared wallet stops before the fallback provider request", async () => {
    const h = harness(success(transcript("  ")), "unused", "reserved");
    try {
      const output = await h.run();
      expect(isBridgeFail(output)).toBe(true);
      expect(output).toContain(
        publicCapTranslation.scopedT(defaultLocale).t("repository.heldByRunningReply"),
      );
      expect(h.bridgeCalls).toHaveLength(0);
      expect(h.completed).not.toHaveBeenCalled();
      expect(h.deduct).not.toHaveBeenCalled();
      expect(h.release).not.toHaveBeenCalled();
      // Fresh holds of other replies: the same expected refusal as the chat
      // request gate, counted as an outcome instead of a warning row.
      expect(h.logs.warn).not.toHaveBeenCalledWith(
        "[GapFill] Bridge credit reservation refused before provider dispatch",
        expect.anything(),
      );
      expect(h.logs.info).toHaveBeenCalledWith(
        OperationalOutcome.CONCURRENT_BRIDGE_CREDIT_HOLD,
        expect.objectContaining({
          apiProvider: audioModel?.apiProvider,
          refusalReason: "live-holds",
          refusalDetail: expect.objectContaining({
            availableCredits: 0,
            spendableCredits: 11.8,
            reservedCredits: 11.8,
            activeHolderCount: 1,
            freshHolderCount: 1,
            freshHeldCredits: 11.8,
            reservationEvidence: {
              reason: "live-holds",
              siblingHoldsWaited: 0,
              sampledHolds: [{
                holdTag: expect.stringMatching(/^[a-f0-9]{16}$/),
                fromThisBridgeBatch: false,
              }],
            },
            holders: [{
              amount: 11.8,
              modelId: audioModel?.id ?? null,
              ageMs: 2000,
              lastRefreshAgeMs: 2000,
              expiresInMs: 10000,
            }],
          }),
        }),
      );
    } finally {
      h.restore();
    }
  });

  test("a wallet held by a stale hold stays a warning", async () => {
    const h = harness(success(transcript("  ")), "unused", "reserved-stale");
    try {
      const output = await h.run();
      expect(isBridgeFail(output)).toBe(true);
      expect(h.bridgeCalls).toHaveLength(0);
      expect(h.logs.info).not.toHaveBeenCalledWith(
        OperationalOutcome.CONCURRENT_BRIDGE_CREDIT_HOLD,
        expect.anything(),
      );
      expect(h.logs.warn).toHaveBeenCalledWith(
        "[GapFill] Bridge credit reservation refused before provider dispatch",
        expect.objectContaining({
          refusalReason: "live-holds",
          refusalDetail: expect.objectContaining({
            freshHolderCount: 0,
            reservedCredits: 11.8,
          }),
        }),
      );
    } finally {
      h.restore();
    }
  });

  test.each([
    ["same batch", false],
    ["same batch", true],
    ["separate batches", false],
    ["separate batches", true],
  ] as const)(
    "a bridge waits for a bridge hold in %s (aborted: %s)",
    async (scope, abort) => {
      const h = harness(success(transcript("  ")), "Audio description.");
      const controller = new AbortController();
      const { promise: debitMayFinish, resolve: finishDebit } =
        Promise.withResolvers<void>();
      const { promise: debitStarted, resolve: startDebit } =
        Promise.withResolvers<void>();
      const { promise: siblingRefused, resolve: refuseSibling } =
        Promise.withResolvers<void>();
      const firstHold = "first-bridge-hold";
      const grant = (holdId: string) =>
        success({ holdId, granted: 100, available: 100, spendable: 100, reserved: 0 });
      h.deduct.mockImplementationOnce(async () => {
        startDebit();
        await debitMayFinish;
      });
      h.reserve
        .mockResolvedValueOnce(grant(firstHold))
        .mockImplementationOnce(async () => {
          refuseSibling();
          return success({
            holdId: null,
            granted: 0,
            available: 0,
            spendable: 100,
            reserved: 100,
            holders: [{
              holdId: firstHold,
              amount: 100,
              modelId: audioModel?.id ?? null,
              ageMs: 40,
              lastRefreshAgeMs: 40,
              expiresInMs: 10000,
            }],
          });
        })
        .mockResolvedValueOnce(grant("second-bridge-hold"));

      const run = () => h.run(AudioAttachmentMode.WORDS, controller.signal);
      const batch =
        scope === "same batch"
          ? BridgeCall.withSharedCreditHolds(controller.signal, () => Promise.all([run(), run()]))
          : Promise.all([
              BridgeCall.withSharedCreditHolds(controller.signal, run),
              debitStarted.then(() =>
                BridgeCall.withSharedCreditHolds(controller.signal, run),
              ),
            ]);
      try {
        await siblingRefused;
        expect(h.reserve).toHaveBeenCalledTimes(2);
        if (abort) {
          controller.abort();
        }
        finishDebit();
        await batch;
        expect(h.reserve).toHaveBeenCalledTimes(abort ? 2 : 3);
        expect(h.bridgeCalls).toHaveLength(abort ? 1 : 2);
        expect(h.deduct).toHaveBeenCalledTimes(abort ? 1 : 2);
        expect(h.logs.warn).not.toHaveBeenCalledWith(
          "[GapFill] Bridge credit reservation refused before provider dispatch",
          expect.anything(),
        );
      } finally {
        finishDebit();
        await batch;
        h.restore();
      }
    },
  );

  test("bridges of one batch each hold what they can run with, so they start together (prod 2026-12-17 T3r22lFrxhvy5zFW)", async () => {
    const h = harness(success(transcript("  ")), "Audio description.");
    const controller = new AbortController();
    try {
      await BridgeCall.withSharedCreditHolds(controller.signal, () =>
        Promise.all([
          h.run(AudioAttachmentMode.WORDS, controller.signal),
          h.run(AudioAttachmentMode.WORDS, controller.signal),
        ]),
      );
      expect(h.reserve).toHaveBeenCalledTimes(2);
      for (const [request] of h.reserve.mock.calls) {
        expect(request.desired).toBe(request.minimum);
        expect(request.minimum).toBeGreaterThan(0);
      }
      h.reserve.mockClear();
      // A lone bridge outside a batch still reserves its worst case.
      await h.run(AudioAttachmentMode.WORDS, controller.signal);
      const [lone] = h.reserve.mock.calls[0] ?? [];
      expect(lone && lone.desired > lone.minimum).toBe(true);
    } finally {
      h.restore();
    }
  });

  test("an empty wallet still reports insufficient credits before provider dispatch", async () => {
    const h = harness(success(transcript("  ")), "unused", "insufficient");
    try {
      const output = await h.run();
      expect(isBridgeFail(output)).toBe(true);
      expect(output).toContain("Insufficient credits.");
      expect(h.bridgeCalls).toHaveLength(0);
      expect(h.deduct).not.toHaveBeenCalled();
    } finally {
      h.restore();
    }
  });

  test("an empty transcript (music, noise) falls back to the LLM bridge", async () => {
    const h = harness(
      success(transcript("  ")),
      "Instrumental lo-fi beat, no vocals.",
    );
    try {
      const output = await h.run();
      expect(output).toBe("Instrumental lo-fi beat, no vocals.");
      expect(h.transcribe).toHaveBeenCalledTimes(1);
      expect(h.bridgeCalls).toHaveLength(1);
      expect(h.deduct).toHaveBeenCalledTimes(1);
      expect(h.logs.info).toHaveBeenCalledWith(
        "[GapFill] Audio attachment has no speech, describing it with the audio LLM bridge",
        expect.objectContaining({
          sttModelId: SttModelId.WHISPER_LARGE_V3,
          creditCost: 0.4,
        }),
      );
      expect(h.logs.error).not.toHaveBeenCalled();
    } finally {
      h.restore();
    }
  });

  test("STT and the LLM bridge both failing returns the failure with both reasons, nothing billed by the bridge", async () => {
    const h = harness(
      fail({
        message: sttT("post.errors.noSttProviderConfigured"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
      null,
    );
    try {
      const output = await h.run();
      expect(output).not.toBeNull();
      expect(output !== null && isBridgeFail(output)).toBe(true);
      const reason =
        output !== null && isBridgeFail(output)
          ? getBridgeFailReason(output)
          : "";
      expect(reason).toContain(
        `speech-to-text: ${sttT("post.errors.noSttProviderConfigured")}`,
      );
      expect(reason).toContain("audio bridge:");
      expect(h.deduct).not.toHaveBeenCalled();
      expect(h.completed).not.toHaveBeenCalled();
      expect(h.release).toHaveBeenCalledWith(["bridge-hold"], h.logs.logger);
    } finally {
      h.restore();
    }
  });
});
