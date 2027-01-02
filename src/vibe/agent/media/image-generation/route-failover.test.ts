/**
 * Same-model image route failover (prod 2026-12-10..14: ModelsLab answered
 * "This model is temporarily unavailable" for Nano Banana Pro on both
 * attempts, 6 times, while AI/ML API serves the same model). A provider
 * outage retries the same model on its next catalog route; a refusal, an
 * input error or a single-route model never does. The user pays the quoted
 * price; the ledger row names the route that served the image.
 *
 * AI/ML API has since closed that model for our account, so the catalog lists
 * ModelsLab alone and the harness adds the second route these cases need.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  type ErrorResponseType,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { WidgetData } from "next-vibe/core/utils/json";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";
import type { z } from "zod";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import { agentEnv } from "../../env";
import * as envAvailability from "../../availability/env-availability";
import { ApiProvider, isModelOptionImageBased } from "../../models/models";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import {
  markMediaFailureLogged,
  snapshotMediaToolTiming,
  takeMediaToolTiming,
} from "../shared/media-tool-timing";
import definition from "./definition";
import { ImageQuality, ImageSize } from "./enum";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import { priceImageGeneration } from "./pricing";
import {
  httpFailureSource,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import {
  clearRouteStalls,
  PROVIDER_FAMILY_REPROBE_MS,
  recordProviderFamilyHold,
} from "../../ai-stream/providers/routing/route-stall-breaker";
import { AIMLAPI_IMAGE_ACCOUNT_POLICY } from "./providers/aimlapi";
import * as aimlapiProvider from "./providers/aimlapi";
import * as modelsLabProvider from "./providers/modelslab";
import * as unbottledProvider from "./providers/unbottled";
import { ImageGenerationRepository } from "./repository";

afterEach(() => mock.restore());

const { t: tImage } = scopedTranslation.scopedT("en-US");

const catalogRoutes = models.getImageGenRoutes;

function withBackupRoute(
  modelId: models.ImageGenModelId,
): ReturnType<typeof catalogRoutes> {
  const routes = catalogRoutes(modelId);
  const primary = routes[0];
  return modelId === models.ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW &&
    primary
    ? [
        ...routes,
        {
          ...primary,
          apiProvider: ApiProvider.AIMLAPI,
          providerModel: "google/gemini-3-pro-image-preview",
        },
      ]
    : routes;
}

const user = {
  isPublic: false as const,
  id: "22222222-2222-4222-8222-222222222222",
  leadId: "11111111-1111-4111-8111-111111111111",
  roles: [UserPermissionRole.CUSTOMER],
};

async function harness(): Promise<{
  deduct: ReturnType<typeof spyOn<typeof media, "deductMediaCredits">>;
  logger: ReturnType<typeof createEndpointLogger>;
}> {
  spyOn(models, "getImageGenRoutes").mockImplementation(withBackupRoute);
  spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
    success(undefined),
  );
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    modelsLab: true,
    aimlApi: true,
  });
  const { t: tCredits } = creditsTranslation.scopedT("en-US");
  spyOn(media, "checkMediaBalance").mockResolvedValue(
    success({
      tCredits,
      holdId: "hold-failover",
      releaseHold: async (): Promise<void> => undefined,
    }),
  );
  const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
    success({ charged: 0 }),
  );
  const png = await sharp({
    create: {
      width: 8,
      height: 8,
      channels: 3,
      background: { r: 40, g: 120, b: 200 },
    },
  })
    .png()
    .toBuffer();
  spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
    Object.assign(
      mock(async () => new Response(new Uint8Array(png), { status: 200 })),
      { preconnect: fetch.preconnect },
    ),
  );
  spyOn(storageIndex.getStorageAdapter(), "uploadFile").mockResolvedValue({
    url: "/api/en-US/vibe/agent/chat/threads/files/t/image.png",
    fileId: "image.png",
    metadata: {
      id: "image.png",
      filename: "image.png",
      originalFilename: "image.png",
      mimeType: "image/png",
      size: png.byteLength,
      uploadedAt: new Date(),
      threadId: "t",
    },
  });
  return { deduct, logger: createEndpointLogger(false, "en-US") };
}

async function generate(
  modelId: models.ImageGenModelId,
  logger: ReturnType<typeof createEndpointLogger>,
  callerToolCallId?: string,
): ReturnType<typeof ImageGenerationRepository.generateImage> {
  const { t } = scopedTranslation.scopedT("en-US");
  return await ImageGenerationRepository.generateImage(
    definition.POST.requestSchema.parse({
      model: modelId,
      prompt: "A lighthouse at dusk",
    }),
    user,
    "en-US",
    logger,
    t,
    { ...rootlessToolExecutionContext(), callerToolCallId },
    Platform.NEXT_API,
  );
}

const unavailable = (): Promise<ErrorResponseType> =>
  Promise.resolve(
    fail({
      message: tImage("post.errors.externalServiceError", {
        message:
          "This model is temporarily unavailable. Retry later or use another model.",
      }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  );

describe("same-model image route failover", () => {
  const nanoBananaPro = models.ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW;

  it.each([
    ["black", "image-provider-blank-output"],
    ["missing", "image-provider-output-unavailable"],
  ])("keeps the receipt for %s provider output without billing", async (output, denialCode) => {
    const { deduct, logger } = await harness();
    const image = await sharp({
      create: {
        width: 8,
        height: 8,
        channels: 3,
        background: { r: 0, g: 0, b: 0 },
      },
    })
      .png()
      .toBuffer();
    spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
      Object.assign(
        mock(async () =>
          output === "black"
            ? new Response(new Uint8Array(image), { status: 200 })
            : new Response(null, { status: 404 }),
        ),
        { preconnect: fetch.preconnect },
      ),
    );
    spyOn(aimlapiProvider, "generateWithAimlapi").mockResolvedValue(
      success({
        imageUrl: "https://cdn.example.test/output.png",
        providerJobId: "fixture-output-job",
      }),
    );

    const result = await generate(models.ImageGenModelId.NANO_BANANA_3, logger);
    if (result.success) {
      return expect.unreachable("Expected an unavailable image response");
    }
    expect(result.errorType).toEqual(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
    expect(httpFailureSource(result)).toMatchObject({
      stage: "handler-result",
      denialCode,
      evidence: {
        apiProvider: ApiProvider.AIMLAPI,
        providerJobId: "fixture-output-job",
      },
    });
    expect(deduct).not.toHaveBeenCalled();
  });

  it("lists no AI/ML API route for Nano Banana Pro", () => {
    expect(
      models.getImageGenRoutes(nanoBananaPro).map((route) => route.apiProvider),
    ).toEqual([ApiProvider.MODELSLAB]);
  });

  it("serves the model on the next route when the primary provider is down, bills the quoted price and records the serving route", async () => {
    const { deduct, logger } = await harness();
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateImageWithModelsLab",
    ).mockImplementation(({ onProviderJobId }) => {
      onProviderJobId?.("modelslab-failed-job");
      return unavailable();
    });
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockResolvedValue(
      success({
        imageUrl: "https://cdn.example.test/pro.png",
        upstreamCostUsd: 0.25,
        providerJobId: "aiml-job-1",
      }),
    );

    const result = await generate(
      nanoBananaPro,
      logger,
      "image-route-failover",
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(modelsLab).toHaveBeenCalledTimes(1);
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(aimlapi.mock.calls[0]?.[0].providerModel).toBe(
      "google/gemini-3-pro-image-preview",
    );

    const primary = models.getImageGenModelById(nanoBananaPro);
    if (!primary || !isModelOptionImageBased(primary)) {
      expect.unreachable("Nano Banana Pro must be image priced");
    }
    const quoted = priceImageGeneration(
      primary,
      ImageSize.SQUARE_1024,
      ImageQuality.STANDARD,
      false,
    ).creditCost;
    expect(deduct).toHaveBeenCalledTimes(1);
    const call = deduct.mock.calls[0];
    expect(call?.[1]).toBe(quoted);
    expect(call?.[6]).toMatchObject({
      modelId: nanoBananaPro,
      apiProvider: ApiProvider.AIMLAPI,
      providerJobId: "aiml-job-1",
    });
    expect(call?.[7]).toBe(0.25);
    expect(error).toHaveBeenCalledWith(
      "[ImageGen] Provider route failed - same model retried on the next route",
      expect.objectContaining({
        failedProvider: ApiProvider.MODELSLAB,
        failedProviderJobId: "modelslab-failed-job",
        failoverProvider: ApiProvider.AIMLAPI,
        recovered: true,
        failoverOutcome: "served",
        failureKind: "outage",
      }),
    );
    const timing = takeMediaToolTiming({ threadId: undefined, callerToolCallId: "image-route-failover" });
    expect(timing).toMatchObject({
      tool: "generate_image",
      attempts: [
        {
          provider: ApiProvider.MODELSLAB,
          requestId: "modelslab-failed-job",
          // The failover row above is this failure's error row.
          outcome: "failed",
        },
        { provider: ApiProvider.AIMLAPI, requestId: "aiml-job-1" },
      ],
    });
    expect(
      timing && "attempts" in timing ? timing.attempts[1]?.outcome : null,
    ).toBeUndefined();
  });

  it("logs recovered false and returns the failure when the next route is down too", async () => {
    const { deduct, logger } = await harness();
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockImplementation(
      unavailable,
    );
    spyOn(aimlapiProvider, "generateWithAimlapi").mockResolvedValue(
      fail({
        message: tImage("post.errors.externalServiceError", {
          message: "The service is temporarily overloaded. (HTTP 529)",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const result = await generate(nanoBananaPro, logger);
    expect(result.success).toBe(false);
    expect(deduct).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "[ImageGen] Provider route failed - same model retried on the next route",
      expect.objectContaining({
        recovered: false,
        failoverOutcome: "failed",
        failoverError: expect.any(String),
      }),
    );
  });

  it("never fails over on a content refusal", async () => {
    const { logger } = await harness();
    // ModelsLab reports moderation as a failed call in its own words.
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockResolvedValue(
      fail({
        message: tImage("post.errors.externalServiceError", {
          message:
            "Request blocked: NSFW content detected, service temporarily limited",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi");
    const result = await generate(nanoBananaPro, logger);
    expect(result).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: {
        modelUsed: nanoBananaPro,
        creditCost: 0,
        refusal: {
          kind: "contentPolicy",
        },
      },
    });
    expect(result.success && result.data.refusal?.message).toContain(
      "Nano Banana Pro",
    );
    expect(aimlapi).not.toHaveBeenCalled();
  });

  it("never fails over on a request the provider rejected as invalid", async () => {
    const { logger } = await harness();
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockResolvedValue(
      fail({
        message: tImage("post.errors.externalServiceError", {
          message: "The height field must not be greater than 1024",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi");
    expect((await generate(nanoBananaPro, logger)).success).toBe(false);
    expect(aimlapi).not.toHaveBeenCalled();
  });

  it("retains the failed job receipt for a single-route model without billing", async () => {
    const { deduct, logger } = await harness();
    const single = models.ImageGenModelId.NANO_BANANA_3;
    expect(models.getImageGenRoutes(single)).toHaveLength(1);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockImplementation(async ({ onProviderJobId }) => {
      onProviderJobId?.("aiml-first-job");
      onProviderJobId?.("aiml-retried-job");
      return markMediaFailureLogged(
        fail({
          message: tImage("post.errors.externalServiceError", {
            message:
              "The provider completed without returning any image output (HTTP 500)",
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      );
    });
    const modelsLab = spyOn(modelsLabProvider, "generateImageWithModelsLab");
    expect((await generate(single, logger, "image-single-route")).success).toBe(
      false,
    );
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: "image-single-route" })).toMatchObject({
      tool: "generate_image",
      attempts: [
        {
          provider: ApiProvider.AIMLAPI,
          requestId: "aiml-retried-job",
          // The client logged "[AIMLAPI Images] API error" for it (prod
          // 2026-12-18 07:39 zaxL): no second slow-wait row (RHAw).
          outcome: "failed",
        },
      ],
    });
    expect(deduct).not.toHaveBeenCalled();
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(modelsLab).not.toHaveBeenCalled();
    expect(
      error.mock.calls.some(
        ([message]) =>
          message ===
          "[ImageGen] Provider route failed - same model retried on the next route",
      ),
    ).toBe(false);
  });

  it("offers another available image model during Seedream maintenance without resubmitting or billing", async () => {
    const { deduct, logger } = await harness();
    const seedream = models.ImageGenModelId.SEEDREAM_5_5_UNCENSORED;
    const model = models.getImageGenModelById(seedream);
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockImplementation(async ({ onProviderJobId }) => {
      onProviderJobId?.("maintenance-job");
      return markMediaFailureLogged(
        fail({
          message: tImage("post.errors.externalServiceError", {
            message:
              "The model is under maintenance, please contact support. (HTTP 500)",
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
      );
    });
    const result = await generate(seedream, logger);
    expect(!result.success && result.message).toContain(
      `${model?.name} isn't available here right now.`,
    );
    // The offer keeps to models of the same content that run here, never itself.
    const offered =
      (result.success ? "" : result.message)
        .match(/Available now: (.+)\. Pick one/)?.[1]
        ?.split(", ") ?? [];
    expect(offered.length).toBeGreaterThan(1);
    expect(offered).not.toContain(model?.name);
    const servable = models
      .filterImageGenModels(
        null,
        user,
        await envAvailability.getEnvAvailability(),
      )
      .filter(({ content }) => content === model?.content)
      .map(({ name }) => name);
    expect(offered.filter((name) => !servable.includes(name))).toEqual([]);
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    expect(httpFailureSource(result)).toMatchObject({
      stage: "handler-result",
      denialCode: "image-provider-maintenance",
      evidence: {
        apiProvider: ApiProvider.AIMLAPI,
        providerJobId: "maintenance-job",
        routeAttempts: 1,
      },
    });
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(deduct).not.toHaveBeenCalled();
  });

  it("keeps the active provider receipt when image generation moves to the background", async () => {
    const { logger } = await harness();
    const callId = "image-handoff";
    spyOn(aimlapiProvider, "generateWithAimlapi").mockImplementation(
      async ({ onProviderJobId }) => {
        onProviderJobId?.("job-at-handoff");
        snapshotMediaToolTiming({ threadId: undefined, callerToolCallId: callId });
        onProviderJobId?.("background-job");
        return await unavailable();
      },
    );
    expect(
      (await generate(models.ImageGenModelId.NANO_BANANA_3, logger, callId))
        .success,
    ).toBe(false);
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callId })).toMatchObject({
      tool: "generate_image",
      attempts: [
        { provider: ApiProvider.AIMLAPI, requestId: "job-at-handoff" },
      ],
    });
  });

  it("never fails over to a remote unbottled instance (another wallet and price)", async () => {
    const { logger } = await harness();
    const fluxUltra = models.ImageGenModelId.FLUX_PRO_1_1_ULTRA;
    expect(
      models.getImageGenRoutes(fluxUltra).map((route) => route.apiProvider),
    ).toEqual([
      ApiProvider.AIMLAPI,
      ApiProvider.MODELSLAB,
      ApiProvider.UNBOTTLED,
    ]);
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      modelsLab: true,
      unbottledSystem: true,
    });
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockImplementation(
      unavailable,
    );
    spyOn(aimlapiProvider, "generateWithAimlapi").mockImplementation(
      unavailable,
    );
    const remote = spyOn(unbottledProvider, "generateImageWithUnbottled");
    expect((await generate(fluxUltra, logger)).success).toBe(false);
    expect(remote).not.toHaveBeenCalled();
  });

  it.each([
    {
      model: models.ImageGenModelId.FLUX_PRO_1_1_ULTRA,
      aiMlModel: "blackforestlabs/flux-pro-1.1-ultra",
      modelsLabModel: "flux-pro-1.1-ultra",
    },
  ])(
    "prefers the cheaper FLUX route and charges the quote on recovery for $model",
    async ({ model, aiMlModel, modelsLabModel }) => {
      const { deduct, logger } = await harness();
      const aimlapi = spyOn(
        aimlapiProvider,
        "generateWithAimlapi",
      ).mockImplementation(unavailable);
      const modelsLab = spyOn(
        modelsLabProvider,
        "generateImageWithModelsLab",
      ).mockResolvedValue(
        success({
          imageUrl: "https://cdn.example.test/flux.png",
          providerJobId: "modelslab-flux-fixture",
          jobTiming: {
            submitMs: 1,
            pollDelayMs: 0,
            pollRequestMs: 0,
            pollCount: 0,
            failedPollCount: 0,
            initialEtaSeconds: null,
            providerGenerationTime: null,
          },
        }),
      );
      const primary = models.getImageGenModelById(model);
      if (!primary || !isModelOptionImageBased(primary)) {
        expect.unreachable("FLUX must be image priced");
      }

      expect(primary.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect((await generate(model, logger)).success).toBe(true);
      expect(aimlapi).toHaveBeenCalledTimes(1);
      expect(aimlapi.mock.calls[0]?.[0].providerModel).toBe(aiMlModel);
      expect(modelsLab).toHaveBeenCalledTimes(1);
      expect(modelsLab.mock.calls[0]?.[0].providerModel).toBe(modelsLabModel);
      expect(deduct).toHaveBeenCalledTimes(1);
      expect(deduct.mock.calls[0]?.[1]).toBe(
        priceImageGeneration(
          primary,
          ImageSize.SQUARE_1024,
          ImageQuality.STANDARD,
          false,
        ).creditCost,
      );
      expect(deduct.mock.calls[0]?.[6]).toMatchObject({
        modelId: model,
        apiProvider: ApiProvider.MODELSLAB,
        providerJobId: "modelslab-flux-fixture",
      });
    },
  );

  it("uses the available ModelsLab route for FLUX without an AI/ML API key", async () => {
    const { logger } = await harness();
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      aimlApi: false,
    });
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockImplementation(unavailable);
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateImageWithModelsLab",
    ).mockImplementation(unavailable);

    await generate(models.ImageGenModelId.FLUX_PRO_1_1_ULTRA, logger);
    expect(aimlapi).not.toHaveBeenCalled();
    expect(modelsLab).toHaveBeenCalledTimes(1);
    expect(modelsLab.mock.calls[0]?.[0].providerModel).toBe(
      "flux-pro-1.1-ultra",
    );
  });

  it("fails FLUX over to ModelsLab when AI/ML API restricts the account family", async () => {
    const { logger } = await harness();
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockResolvedValue(
      withRouteFailureSource(
        fail({
          message: tImage("post.errors.providerUsagePolicyRestricted"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
        "handler-result",
        AIMLAPI_IMAGE_ACCOUNT_POLICY,
        { model: "blackforestlabs/flux-pro-1.1-ultra", status: 403 },
      ),
    );
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateImageWithModelsLab",
    ).mockResolvedValue(
      success({
        imageUrl: "https://cdn.modelslab.example.test/flux-failover.png",
        providerJobId: "modelslab-flux-policy-failover",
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

    const res = await generate(
      models.ImageGenModelId.FLUX_PRO_1_1_ULTRA,
      logger,
    );
    expect(res.success).toBe(true);
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(modelsLab).toHaveBeenCalledTimes(1);
    expect(modelsLab.mock.calls[0]?.[0].providerModel).toBe(
      "flux-pro-1.1-ultra",
    );
  });

  it("rejects a single-route model before any provider call while its family is held", async () => {
    try {
      const { logger } = await harness();
      const now = Date.now();
      recordProviderFamilyHold(
        ApiProvider.AIMLAPI,
        "google/gemini-nano-banana-3",
        {
          until: now + PROVIDER_FAMILY_REPROBE_MS,
          familyLabel: "google",
          refusal: {
            status: 403,
            statusText: "Forbidden",
            body: "restricted",
            contentType: "application/json",
          },
        },
        now,
      );
      spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
        ...(await envAvailability.getEnvAvailability()),
        heldRoutes: [
          {
            apiProvider: ApiProvider.AIMLAPI,
            family: "google",
            until: now + PROVIDER_FAMILY_REPROBE_MS,
            code: "model-family-restricted",
          },
        ],
      });
      const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi");
      const res = await generate(models.ImageGenModelId.NANO_BANANA_3, logger);
      expect(res.success).toBe(false);
      expect(aimlapi).not.toHaveBeenCalled();
    } finally {
      clearRouteStalls();
    }
  });
});

/** Fixture fetch: ModelsLab submits and polls from queues, else image bytes. */
async function modelsLabFixture(
  submits: Array<Record<string, z.core.util.JSONType>>,
  polls: Array<Record<string, z.core.util.JSONType>>,
): Promise<{ urls: string[] }> {
  agentEnv.MODELSLAB_API_KEY = "fixture-only";
  const png = await sharp({
    create: { width: 8, height: 8, channels: 3, background: "#2878c8" },
  })
    .png()
    .toBuffer();
  const urls: string[] = [];
  spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
    Object.assign(
      mock(async (input: RequestInfo | URL) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        urls.push(url);
        const replay = { headers: { "x-vibe-fixture-replay": "true" } };
        if (/\/images\/(text2img|text-to-image)$/.test(url)) {
          return Response.json(submits.shift() ?? {}, replay);
        }
        if (url.includes("/images/fetch/")) {
          return Response.json(polls.shift() ?? {}, replay);
        }
        return new Response(new Uint8Array(png), { status: 200 });
      }),
      { preconnect: fetch.preconnect },
    ),
  );
  return { urls };
}

const submitCount = (urls: string[]): number =>
  urls.filter((url) => /\/images\/(text2img|text-to-image)$/.test(url))
    .length;

/**
 * Polled ModelsLab jobs that fail on the provider's side (prod 2026-12-15:
 * z-image-base jobs hung ~20 min as "processing", then "Request failed, try
 * new API call"; the resubmit hung another ~20 min). With another usable
 * route the next vendor serves at once; only without one does ModelsLab get
 * the single resubmit. Runs the real ModelsLab adapter on fixture responses.
 */
describe("polled provider job failures", () => {
  const nanoBananaPro = models.ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW;
  const originalKey = agentEnv.MODELSLAB_API_KEY;
  afterEach(() => {
    agentEnv.MODELSLAB_API_KEY = originalKey;
  });

  it("serves the model on the next route when a polled ModelsLab job fails, without a ModelsLab resubmit", async () => {
    const { logger } = await harness();
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { urls } = await modelsLabFixture(
      [{ status: "processing", id: 9001, eta: 80 }],
      [{ status: "failed", message: "Request failed, try new API call" }],
    );
    const aimlapi = spyOn(
      aimlapiProvider,
      "generateWithAimlapi",
    ).mockResolvedValue(
      success({
        imageUrl: "https://cdn.example.test/pro.png",
        providerJobId: "aiml-job-2",
      }),
    );

    const result = await generate(nanoBananaPro, logger);
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(submitCount(urls)).toBe(1);
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      "[ModelsLab Image] Provider-side job failure, next route takes over",
      expect.objectContaining({ outcome: "failover-to-next-route" }),
    );
    expect(error).toHaveBeenCalledWith(
      "[ImageGen] Provider route failed - same model retried on the next route",
      expect.objectContaining({
        failedProvider: ApiProvider.MODELSLAB,
        failoverProvider: ApiProvider.AIMLAPI,
        recovered: true,
        servingRoute: `${ApiProvider.AIMLAPI}:google/gemini-3-pro-image-preview`,
        failedJobs: [
          expect.objectContaining({
            provider: "ModelsLab",
            stage: "poll",
            status: "failed",
            jobId: "9001",
          }),
        ],
      }),
    );
    expect(
      error.mock.calls.some(
        ([message]) =>
          message === "[ModelsLab Image] Generation failed after retry",
      ),
    ).toBe(false);
  });

  it("resubmits once to ModelsLab when no other route is usable", async () => {
    const { logger } = await harness();
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      modelsLab: true,
      unbottledSystem: false,
    });
    const { urls } = await modelsLabFixture(
      [
        { status: "processing", id: 9101, eta: 80 },
        { status: "processing", id: 9102, eta: 80 },
      ],
      [
        { status: "failed", message: "Request failed, try new API call" },
        {
          status: "success",
          id: 9102,
          output: ["https://cdn.example.test/z.png"],
        },
      ],
    );
    const remote = spyOn(unbottledProvider, "generateImageWithUnbottled");
    const result = await generate(models.ImageGenModelId.Z_IMAGE_BASE, logger);
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(submitCount(urls)).toBe(2);
    expect(remote).not.toHaveBeenCalled();
  });

  it("keeps a content refusal from a polled job final (no failover, no resubmit)", async () => {
    const { logger } = await harness();
    const { urls } = await modelsLabFixture(
      [{ status: "processing", id: 9201, eta: 80 }],
      [
        {
          status: "failed",
          message: "Request blocked: NSFW content detected",
        },
      ],
    );
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi");
    expect(await generate(nanoBananaPro, logger)).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: { refusal: { kind: "contentPolicy" } },
    });
    expect(submitCount(urls)).toBe(1);
    expect(aimlapi).not.toHaveBeenCalled();
  });

  it("shows the slow-provider notice once when the job passes the slow point", async () => {
    const { logger } = await harness();
    spyOn(logger, "warn").mockImplementation(() => undefined);
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      modelsLab: true,
      unbottledSystem: false,
    });
    await modelsLabFixture(
      [{ status: "processing", id: 9301, eta: 80 }],
      [
        ...Array.from({ length: 45 }, () => ({
          status: "processing",
          id: 9301,
          eta: 80,
        })),
        {
          status: "success",
          id: 9301,
          output: ["https://cdn.example.test/s.png"],
        },
      ],
    );
    const partials: WidgetData[] = [];
    const context = rootlessToolExecutionContext();
    context.emitPartialToolResult = async (partial): Promise<void> => {
      partials.push(partial);
    };
    const { t } = scopedTranslation.scopedT("en-US");
    const result = await ImageGenerationRepository.generateImage(
      definition.POST.requestSchema.parse({
        model: models.ImageGenModelId.Z_IMAGE_BASE,
        prompt: "A lighthouse at dusk",
      }),
      user,
      "en-US",
      logger,
      t,
      context,
      Platform.NEXT_API,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(partials).toHaveLength(1);
    expect(partials[0]).toMatchObject({
      slowProvider: { vendor: "ModelsLab" },
    });
  }, 30_000);
});
