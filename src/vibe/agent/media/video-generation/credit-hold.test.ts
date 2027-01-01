import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import * as availability from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import * as media from "../shared/media-generation";
import {
  snapshotMediaToolTiming,
  takeMediaToolTiming,
} from "../shared/media-tool-timing";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import * as modelsLabProvider from "./providers/modelslab";
import * as openRouterProvider from "./providers/openrouter";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

describe("VideoGenerationRepository credit hold lifecycle", () => {
  beforeEach(async () => {
    const available = await availability.getEnvAvailability();
    spyOn(availability, "getEnvAvailability").mockResolvedValue({
      ...available,
      aimlApi: true,
      openRouter: true,
      modelsLab: true,
    });
  });

  it.each([
    models.VideoGenModelId.VEO_3_1_LITE,
    models.VideoGenModelId.GEMINI_OMNI_1_2_FLASH,
    models.VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
  ])(
    "rejects a video reference before reserving credits for %s",
    async (model) => {
      const { t } = scopedTranslation.scopedT("en-US");
      const logger = createEndpointLogger(false, "en-US");
      const balance = spyOn(media, "checkMediaBalance");
      const request = definition.POST.requestSchema.parse({
        model,
        prompt: "Offline input fixture",
        frameReferences: [
          { url: "https://example.test/clip.mp4", role: "reference" },
        ],
      });
      const result = await VideoGenerationRepository.generateVideo(
        request,
        {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.CUSTOMER],
        },
        "en-US",
        logger,
        t,
        rootlessToolExecutionContext(),
        Platform.AI,
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        expected: true,
      });
      expect(balance).not.toHaveBeenCalled();
    },
  );

  it("reserves before dispatch, settles the hold once on success, and releases on provider failure", async () => {
    const model = models.videoGenModelOptions.find(
      ({ id, apiProvider }) =>
        id === models.VideoGenModelId.KLING_V2_5_TURBO_T2V &&
        apiProvider === ApiProvider.MODELSLAB,
    );
    if (!model) {
      expect.unreachable("missing ModelsLab Kling T2V route");
    }
    spyOn(models, "getVideoGenModelById").mockReturnValue(model);
    const { t } = scopedTranslation.scopedT("en-US");
    const { t: tCredits } = creditsTranslation.scopedT("en-US");
    const logger = createEndpointLogger(false, "en-US");
    const user = {
      isPublic: false as const,
      id: "22222222-2222-4222-8222-222222222222",
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    };
    const releaseCalls: boolean[] = [];
    const balance = spyOn(media, "checkMediaBalance").mockImplementation(
      async () =>
        success({
          tCredits,
          holdId: "hold-kling-1",
          releaseHold: async (settled = false) => {
            releaseCalls.push(settled);
          },
        }),
    );
    const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
      success({ charged: 0 }),
    );
    spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
      Object.assign(
        mock(
          async () =>
            new Response(new Uint8Array([0, 0, 0, 8]), { status: 200 }),
        ),
        { preconnect: fetch.preconnect },
      ),
    );
    spyOn(storageIndex.getStorageAdapter(), "uploadFile").mockResolvedValue({
      url: "/api/en-US/vibe/agent/chat/threads/files/t/clip.mp4",
      fileId: "clip.mp4",
      metadata: {
        id: "clip.mp4",
        filename: "clip.mp4",
        originalFilename: "clip.mp4",
        mimeType: "video/mp4",
        size: 4,
        uploadedAt: new Date(),
        threadId: "t",
      },
    });
    const backgroundCallId = "video-credit-hold-background";
    const provider = spyOn(modelsLabProvider, "generateVideoWithModelsLab")
      .mockImplementationOnce(async ({ onProviderJobId }) => {
        const jobTiming = {
          submitMs: 1,
          pollDelayMs: 0,
          pollRequestMs: 0,
          pollCount: 0,
          failedPollCount: 0,
          initialEtaSeconds: 30,
          providerGenerationTime: null,
        };
        onProviderJobId?.("195872463", jobTiming);
        snapshotMediaToolTiming({ threadId: undefined, callerToolCallId: backgroundCallId });
        jobTiming.pollCount = 8;
        return success({
          videoUrl: "https://modelslab.example.test/clip.mp4",
          videoBuffer: Buffer.from([0x00, 0x00, 0x00, 0x18]),
          providerJobId: "195872463",
          jobTiming,
        });
      })
      .mockImplementationOnce(({ onProviderJobId }) => {
        onProviderJobId?.("provider-failed-job", {
          submitMs: 1,
          pollDelayMs: 0,
          pollRequestMs: 0,
          pollCount: 0,
          failedPollCount: 0,
          initialEtaSeconds: null,
          providerGenerationTime: null,
        });
        return Promise.resolve(
          fail({
            message: t("post.errors.generationFailedUnknown"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
        );
      });

    const request = definition.POST.requestSchema.parse({
      model: model.id,
      prompt: "Ocean waves at dusk",
    });

    const ok = await VideoGenerationRepository.generateVideo(
      request,
      user,
      "en-US",
      logger,
      t,
      { ...rootlessToolExecutionContext(), callerToolCallId: backgroundCallId },
      Platform.NEXT_API,
    );
    expect(ok.success).toBe(true);
    expect(balance.mock.calls[0]?.[5]).toEqual({ reserve: true });
    expect(deduct).toHaveBeenCalledTimes(1);
    expect(deduct.mock.calls[0]?.[8]).toEqual(["hold-kling-1"]);
    expect(releaseCalls).toEqual([true]);
    const handoff = takeMediaToolTiming({ threadId: undefined, callerToolCallId: backgroundCallId });
    expect(handoff).toMatchObject({
      tool: "generate_video",
      deliveryMs: 0,
      attempts: [
        {
          requestId: "195872463",
          provider: ApiProvider.MODELSLAB,
          jobTiming: { pollCount: 0, initialEtaSeconds: 30 },
        },
      ],
    });

    const callerToolCallId = "failed-video-credit-hold";
    const recordJob = mock(() => undefined);
    const failed = await VideoGenerationRepository.generateVideo(
      request,
      user,
      "en-US",
      logger,
      t,
      { ...rootlessToolExecutionContext(), callerToolCallId },
      Platform.NEXT_API,
      undefined,
      recordJob,
    );
    expect(failed.success).toBe(false);
    // Recovery needs the provider as well as its job ID.
    expect(recordJob).toHaveBeenCalledWith("provider-failed-job", ApiProvider.MODELSLAB);
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
      tool: "generate_video",
      attempts: [
        { requestId: "provider-failed-job", provider: ApiProvider.MODELSLAB },
      ],
    });
    expect(provider).toHaveBeenCalledTimes(2);
    expect(deduct).toHaveBeenCalledTimes(1);
    expect(releaseCalls).toEqual([true, false]);
  });

  it.each(["request", "body", "storage"] as const)(
    "releases the hold when an authenticated OpenRouter clip fails during %s",
    async (stage) => {
      const { t } = scopedTranslation.scopedT("en-US");
      const { t: tCredits } = creditsTranslation.scopedT("en-US");
      const releaseHold = mock(async (_settled?: boolean) => undefined);
      spyOn(media, "checkMediaBalance").mockResolvedValue(
        success({ tCredits, holdId: "delivery-hold", releaseHold }),
      );
      const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
        success({ charged: 0 }),
      );
      const videoUrl = "https://example.test/api/v1/videos/job/content";
      const downloadHeaders = { Authorization: "Bearer fixture" };
      const provider = spyOn(
        openRouterProvider,
        "generateVideoWithOpenRouter",
      ).mockResolvedValue(
        success({ videoUrl, downloadHeaders, providerJobId: "completed-job" }),
      );
      const download = mock(
        (_input: RequestInfo | URL, _init?: RequestInit): Promise<Response> => {
          if (stage === "request") {
            return Promise.reject(new Error("download connection closed"));
          }
          if (stage === "body") {
            return Promise.resolve(
              new Response(
                new ReadableStream({
                  start(controller) {
                    controller.error(new Error("video body disconnected"));
                  },
                }),
              ),
            );
          }
          return Promise.resolve(new Response(new Uint8Array([0x00, 0x18])));
        },
      );
      spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
        Object.assign(download, { preconnect: fetch.preconnect }),
      );
      const upload = spyOn(
        storageIndex.getStorageAdapter(),
        "uploadFile",
      ).mockRejectedValue(new Error("fixture storage unavailable"));
      const result = await VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          model: models.VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
          prompt: "A paper boat drifting down a stream",
          duration: 10,
        }),
        {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.CUSTOMER],
        },
        "en-US",
        createEndpointLogger(false, "en-US"),
        t,
        rootlessToolExecutionContext(),
        Platform.AI,
      );

      expect(result).toMatchObject({
        success: false,
        errorType:
          stage === "storage"
            ? ErrorResponseTypes.INTERNAL_ERROR
            : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
      expect(provider).toHaveBeenCalledTimes(1);
      expect(download).toHaveBeenCalledWith(videoUrl, {
        headers: downloadHeaders,
      });
      expect(upload).toHaveBeenCalledTimes(stage === "storage" ? 1 : 0);
      expect(deduct).not.toHaveBeenCalled();
      expect(releaseHold).toHaveBeenCalledWith(false);
    },
  );

  it("verifies Studio quotes, bills the catalog quote for a full clip, and refuses a short clip", async () => {
    const model = models.VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE;
    const { t } = scopedTranslation.scopedT("en-US");
    const { t: tCredits } = creditsTranslation.scopedT("en-US");
    const logger = createEndpointLogger(false, "en-US");
    const user = {
      isPublic: false as const,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    };
    const releaseHold = mock(async (_settled?: boolean) => undefined);
    const balance = spyOn(media, "checkMediaBalance").mockResolvedValue(
      success({ tCredits, holdId: "studio-hold", releaseHold }),
    );
    const deduct = spyOn(media, "deductMediaCredits").mockImplementation(
      (_user, cost) => Promise.resolve(success({ charged: cost })),
    );
    const provider = spyOn(
      openRouterProvider,
      "generateVideoWithOpenRouter",
    ).mockResolvedValue(
      success({
        videoUrl: "https://example.test/clip.mp4",
        downloadHeaders: { Authorization: "Bearer fixture" },
        upstreamCostUsd: 2.11,
      }),
    );
    let seconds = 15;
    spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
      Object.assign(
        mock(async () => {
          const mp4 = Buffer.alloc(36);
          mp4.writeUInt32BE(36, 0);
          mp4.write("moov", 4);
          mp4.writeUInt32BE(28, 8);
          mp4.write("mvhd", 12);
          mp4.writeUInt32BE(1_000, 28);
          mp4.writeUInt32BE(seconds * 1_000, 32);
          return new Response(mp4, { status: 200 });
        }),
        { preconnect: fetch.preconnect },
      ),
    );
    const upload = spyOn(
      storageIndex.getStorageAdapter(),
      "uploadFile",
    ).mockResolvedValue({
      fileId: "clip.mp4",
      url: "https://example.test/stored.mp4",
      metadata: {
        id: "clip.mp4",
        filename: "clip.mp4",
        originalFilename: "clip.mp4",
        mimeType: "video/mp4",
        size: 36,
        uploadedAt: new Date(),
        threadId: "test",
      },
    });
    const generate = (quotedCredits: number) =>
      VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          model,
          prompt: "A paper boat drifting down a stream",
          duration: 15,
          saveToStudio: true,
          quotedCredits,
        }),
        user,
        "en-US",
        logger,
        t,
        rootlessToolExecutionContext(),
        Platform.NEXT_API,
      );
    // The quote is the live catalog price (markup ramps weekly), never a literal.
    const route = models.getVideoGenModelById(model);
    if (!route) {
      throw new Error("catalog is missing the video route under test");
    }
    const quote = models.resolveVideoRequest(route, {
      duration: 15,
      saveToStudio: true,
    }).creditCost;
    const rejectedQuote = await generate(quote - 0.000001);
    expect(rejectedQuote).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
      message: t("post.errors.conflict.description"),
    });
    expect(httpFailureSource(rejectedQuote)).toMatchObject({
      denialCode: "studio-video-quote-changed",
      evidence: { quotedCredits: quote - 0.000001, currentCredits: quote },
    });
    expect(balance).not.toHaveBeenCalled();
    expect(provider).not.toHaveBeenCalled();

    expect(await generate(quote + 100)).toMatchObject({
      success: true,
      data: {
        videoUrl: "https://example.test/stored.mp4",
        creditCost: quote,
        outputResolution: "480p",
        durationSeconds: 15,
      },
    });
    expect(provider.mock.calls[0]?.[0]).toMatchObject({ resolution: "480p" });
    expect(deduct.mock.calls[0]?.[1]).toBe(quote);
    expect(deduct.mock.calls[0]?.[7]).toBe(2.11);

    seconds = 4;
    expect(await generate(quote)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    expect(upload).toHaveBeenCalledTimes(1);
    expect(deduct).toHaveBeenCalledTimes(1);
    expect(releaseHold.mock.calls).toEqual([[true], [false]]);
  });
});
