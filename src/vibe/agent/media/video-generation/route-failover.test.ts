/**
 * Same-model video route failover for polled jobs (prod 2026-12-15: a
 * ModelsLab job hung, then failed "Request failed, try new API call"). When
 * the model has another usable route, the next vendor runs it at once; the
 * user pays the quoted price and the ledger names the serving route. Runs the
 * real ModelsLab adapter on fixture responses.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import { agentEnv } from "../../env";
import * as envAvailability from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import { takeMediaToolTiming } from "../shared/media-tool-timing";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import * as aimlapiProvider from "./providers/aimlapi";
import { AIMLAPI_VIDEO_ACCOUNT_POLICY } from "./providers/aimlapi";
import * as modelsLabProvider from "./providers/modelslab";
import * as openRouterProvider from "./providers/openrouter";
import { pendingVideoJobId } from "./providers/pending-job";
import { VideoGenerationRepository } from "./repository";

const V7 = "https://modelslab.com/api/v7/video-fusion";
const originalKey = agentEnv.MODELSLAB_API_KEY;

afterEach(() => {
  mock.restore();
  agentEnv.MODELSLAB_API_KEY = originalKey;
});

describe("same-model video route failover", () => {
  const hailuo = models.VideoGenModelId.HAILUO_2_3_T2V;

  it("declares ModelsLab first and OpenRouter second for Hailuo 2.3", () => {
    expect(
      models
        .getVideoGenRoutes(hailuo)
        .map((route) => route.apiProvider)
        .filter((provider) => provider !== ApiProvider.UNBOTTLED),
    ).toEqual([ApiProvider.MODELSLAB, ApiProvider.OPENROUTER]);
    expect(models.getVideoGenModelById(hailuo)?.apiProvider).toBe(
      ApiProvider.MODELSLAB,
    );
  });

  it.each([
    {
      name: "serves the clip on the next route after the provider's terminal failure",
      status: "failed",
    },
    {
      name: "keeps waiting without another submission when the provider job is active",
      status: "processing",
    },
  ])(
    "$name",
    async ({ status }) => {
      agentEnv.MODELSLAB_API_KEY = "fixture-only";
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
        success(undefined),
      );
      spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
        ...(await envAvailability.getEnvAvailability()),
        modelsLab: true,
        openRouter: true,
      });
      const { t: tCredits } = creditsTranslation.scopedT("en-US");
      spyOn(media, "checkMediaBalance").mockResolvedValue(
        success({
          tCredits,
          holdId: "hold-video-failover",
          releaseHold: async (): Promise<void> => undefined,
        }),
      );
      const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
        success({ charged: 0 }),
      );
      const fetchUrl = `${V7}/fetch/7001`;
      const urls: string[] = [];
      spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
        Object.assign(
          mock(async (input: RequestInfo | URL) => {
            const url = String(input);
            urls.push(url);
            const replay = { headers: { "x-vibe-fixture-replay": "true" } };
            if (url === fetchUrl) {
              return Response.json(
                {
                  id: 7001,
                  status,
                  ...(status === "failed" && {
                    message: "Request failed, try new API call",
                  }),
                },
                replay,
              );
            }
            if (url.startsWith(V7)) {
              return Response.json(
                {
                  id: 7001,
                  status: "processing",
                  eta: 80,
                  fetch_result: fetchUrl,
                },
                replay,
              );
            }
            return new Response(new Uint8Array([0, 0, 0, 8]), { status: 200 });
          }),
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
      const openRouter = spyOn(
        openRouterProvider,
        "generateVideoWithOpenRouter",
      ).mockResolvedValue(
        success({
          videoUrl: "https://example.test/hailuo.mp4",
          videoBuffer: Buffer.from([0x00, 0x00, 0x00, 0x18]),
          providerJobId: "or-video-1",
        }),
      );

      const quoted = models.getVideoGenModelById(hailuo);
      if (!quoted) {
        expect.unreachable("Hailuo 2.3 T2V must be in the catalog");
      }
      const request = definition.POST.requestSchema.parse({
        model: hailuo,
        prompt: "Ocean waves at dusk",
      });
      const callerToolCallId = `video-route-failover-${status}`;
      const result = await VideoGenerationRepository.generateVideo(
        request,
        {
          isPublic: false,
          id: "22222222-2222-4222-8222-222222222222",
          leadId: "11111111-1111-4111-8111-111111111111",
          roles: [UserPermissionRole.CUSTOMER],
        },
        "en-US",
        logger,
        scopedTranslation.scopedT("en-US").t,
        { ...rootlessToolExecutionContext(), callerToolCallId },
        Platform.NEXT_API,
      );

      // Both paths start exactly one ModelsLab job.
      expect(
        urls.filter((url) => url.startsWith(V7) && url !== fetchUrl),
      ).toHaveLength(1);
      if (status === "processing") {
        expect(!result.success && pendingVideoJobId(result)).toBe("7001");
        expect(openRouter).not.toHaveBeenCalled();
        expect(deduct).not.toHaveBeenCalled();
        expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
          tool: "generate_video",
          attempts: [{ provider: ApiProvider.MODELSLAB, requestId: "7001" }],
        });
        return;
      }

      expect(result.success, JSON.stringify(result)).toBe(true);
      expect(openRouter).toHaveBeenCalledTimes(1);
      expect(info).toHaveBeenCalledWith(
        "[ModelsLab Video] Provider-side job failure, next route takes over",
        expect.objectContaining({ outcome: "failover-to-next-route" }),
      );
      expect(error).toHaveBeenCalledWith(
        "[VideoGen] Provider route failed - same model retried on the next route",
        expect.objectContaining({
          failedProvider: ApiProvider.MODELSLAB,
          failoverProvider: ApiProvider.OPENROUTER,
          failedJobs: [
            expect.objectContaining({
              provider: "ModelsLab",
              stage: "poll",
              status: "failed",
              jobId: "7001",
            }),
          ],
        }),
      );
      expect(info).toHaveBeenCalledWith(
        "[VideoGen] Same-model failover route answered",
        expect.objectContaining({
          servingRoute: `${ApiProvider.OPENROUTER}:minimax/hailuo-2.3`,
          recovered: true,
        }),
      );
      expect(
        error.mock.calls.some(
          ([message]) => message === "[ModelsLab Video] Job terminal failure",
        ),
      ).toBe(false);
      // The quoted price, recorded against the serving route.
      expect(deduct).toHaveBeenCalledTimes(1);
      expect(deduct.mock.calls[0]?.[1]).toBe(
        models.resolveVideoRequest(quoted, request).creditCost,
      );
      expect(deduct.mock.calls[0]?.[6]).toMatchObject({
        modelId: hailuo,
        apiProvider: ApiProvider.OPENROUTER,
        providerJobId: "or-video-1",
      });
      expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
        tool: "generate_video",
        attempts: [
          {
            provider: ApiProvider.MODELSLAB,
            requestId: "7001",
            jobTiming: { pollCount: 1, initialEtaSeconds: 80 },
          },
          { provider: ApiProvider.OPENROUTER, requestId: "or-video-1" },
        ],
      });
    },
    30_000,
  );

  it("fails Veo 3.1 Fast over to ModelsLab when AI/ML API restricts the account family", async () => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
      success(undefined),
    );
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      aimlApi: true,
      modelsLab: true,
    });
    const { t: tCredits } = creditsTranslation.scopedT("en-US");
    spyOn(media, "checkMediaBalance").mockResolvedValue(
      success({
        tCredits,
        holdId: "hold-veo-failover",
        releaseHold: async (): Promise<void> => undefined,
      }),
    );
    const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
      success({ charged: 0 }),
    );
    spyOn(storageIndex.getStorageAdapter(), "uploadFile").mockResolvedValue({
      url: "/api/en-US/vibe/agent/chat/threads/files/t/veo.mp4",
      fileId: "veo.mp4",
      metadata: {
        id: "veo.mp4",
        filename: "veo.mp4",
        originalFilename: "veo.mp4",
        mimeType: "video/mp4",
        size: 4,
        uploadedAt: new Date(),
        threadId: "t",
      },
    });
    const { t: tVideo } = scopedTranslation.scopedT("en-US");
    const aiml = spyOn(
      aimlapiProvider,
      "generateVideoWithAimlapi",
    ).mockResolvedValue(
      withRouteFailureSource(
        fail({
          message: tVideo("post.errors.providerAccountUnavailable"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        AIMLAPI_VIDEO_ACCOUNT_POLICY,
        { model: "google/veo-3.1-t2v-fast", status: 403 },
      ),
    );
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateVideoWithModelsLab",
    ).mockResolvedValue(
      success({
        videoUrl: "https://example.test/veo-fast.mp4",
        videoBuffer: Buffer.from([0x00, 0x00, 0x00, 0x18]),
        providerJobId: "modelslab-veo-1",
        jobTiming: {
          submitMs: 10,
          pollDelayMs: 0,
          pollRequestMs: 0,
          pollCount: 0,
          failedPollCount: 0,
          initialEtaSeconds: null,
          providerGenerationTime: null,
        },
      }),
    );

    const request = definition.POST.requestSchema.parse({
      model: models.VideoGenModelId.VEO_3_1_FAST,
      prompt: "Ocean waves at dusk",
    });
    const result = await VideoGenerationRepository.generateVideo(
      request,
      {
        isPublic: false,
        id: "22222222-2222-4222-8222-222222222222",
        leadId: "11111111-1111-4111-8111-111111111111",
        roles: [UserPermissionRole.CUSTOMER],
      },
      "en-US",
      logger,
      scopedTranslation.scopedT("en-US").t,
      {
        ...rootlessToolExecutionContext(),
        callerToolCallId: "veo-policy-failover",
      },
      Platform.NEXT_API,
    );

    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(aiml).toHaveBeenCalledTimes(1);
    expect(modelsLab).toHaveBeenCalledTimes(1);
    expect(deduct).toHaveBeenCalledTimes(1);
  });

  it("tags untagged video provider failures with a typed denial code and evidence", async () => {
    const logger = createEndpointLogger(false, "en-US");
    spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(logger, "info").mockImplementation(() => undefined);
    spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
      success(undefined),
    );
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      aimlApi: false,
      modelsLab: true,
      openRouter: false,
      veniceAI: false,
    });
    const { t: tCredits } = creditsTranslation.scopedT("en-US");
    const { t: tVideo } = scopedTranslation.scopedT("en-US");
    spyOn(media, "checkMediaBalance").mockResolvedValue(
      success({
        tCredits,
        holdId: "hold-veo-outage",
        releaseHold: async (): Promise<void> => undefined,
      }),
    );
    spyOn(modelsLabProvider, "generateVideoWithModelsLab").mockResolvedValue(
      fail({
        message: tVideo("post.errors.generationFailed", {
          error: "HTTP 503 Service Unavailable",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );

    const request = definition.POST.requestSchema.parse({
      model: hailuo,
      prompt: "Ocean waves at dusk",
    });
    const result = await VideoGenerationRepository.generateVideo(
      request,
      {
        isPublic: false,
        id: "22222222-2222-4222-8222-222222222222",
        leadId: "11111111-1111-4111-8111-111111111111",
        roles: [UserPermissionRole.CUSTOMER],
      },
      "en-US",
      logger,
      scopedTranslation.scopedT("en-US").t,
      {
        ...rootlessToolExecutionContext(),
        callerToolCallId: "hailuo-provider-outage",
      },
      Platform.NEXT_API,
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType, result.message).toBe(
        ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      );
      expect(httpFailureSource(result)).toEqual({
        stage: "handler-result",
        denialCode: "video-provider-outage",
        evidence: {
          model: hailuo,
          apiProvider: ApiProvider.MODELSLAB,
          referenceCount: 0,
        },
      });
    }
  });
});
