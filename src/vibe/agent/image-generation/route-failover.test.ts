/**
 * Same-model image route failover (prod 2026-12-10..14: ModelsLab answered
 * "This model is temporarily unavailable" for Nano Banana Pro on both
 * attempts, 6 times, while AI/ML API serves the same model). A provider
 * outage retries the same model on its next catalog route; a refusal, an
 * input error or a single-route model never does. The user pays the quoted
 * price; the ledger row names the route that served the image.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../ai-stream/testing/fetch-cache";
import * as storageIndex from "../chat/storage/index";
import * as envAvailability from "../env-availability";
import { ApiProvider, isModelOptionImageBased } from "../models/models";
import { UncensoredConsentRepository } from "../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import definition from "./definition";
import { ImageQuality, ImageSize } from "./enum";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import { priceImageGeneration } from "./pricing";
import * as aimlapiProvider from "./providers/aimlapi";
import * as modelsLabProvider from "./providers/modelslab";
import * as unbottledProvider from "./providers/unbottled";
import { ImageGenerationRepository } from "./repository";

afterEach(() => mock.restore());

const { t: tImage } = scopedTranslation.scopedT("en-US");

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
    success(undefined),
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
    rootlessToolExecutionContext(),
    Platform.NEXT_API,
  );
}

const unavailable = (): ReturnType<
  typeof modelsLabProvider.generateImageWithModelsLab
> =>
  Promise.resolve(
    fail({
      message: tImage("post.errors.externalServiceError", {
        message: "This model is temporarily unavailable. Retry later or use another model.",
      }),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  );

describe("same-model image route failover", () => {
  const nanoBananaPro = models.ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW;

  it("declares ModelsLab first and AI/ML API second for Nano Banana Pro", () => {
    expect(
      models
        .getImageGenRoutes(nanoBananaPro)
        .map((route) => route.apiProvider),
    ).toEqual([ApiProvider.MODELSLAB, ApiProvider.AIMLAPI]);
  });

  it("serves the model on the next route when the primary provider is down, bills the quoted price and records the serving route", async () => {
    const { deduct, logger } = await harness();
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateImageWithModelsLab",
    ).mockImplementation(unavailable);
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi").mockResolvedValue(
      success({
        imageUrl: "https://cdn.example.test/pro.png",
        upstreamCostUsd: 0.25,
        providerJobId: "aiml-job-1",
      }),
    );

    const result = await generate(nanoBananaPro, logger);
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
    )
      .creditCost;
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
        failoverProvider: ApiProvider.AIMLAPI,
        recovered: true,
        failoverOutcome: "served",
        failureKind: "outage",
      }),
    );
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
      expect.objectContaining({ recovered: false, failoverOutcome: "failed" }),
    );
  });

  it("never fails over on a content refusal", async () => {
    const { logger } = await harness();
    // ModelsLab reports moderation as a failed call in its own words.
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockResolvedValue(
      fail({
        message: tImage("post.errors.externalServiceError", {
          message: "Request blocked: NSFW content detected, service temporarily limited",
        }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi");
    expect((await generate(nanoBananaPro, logger)).success).toBe(false);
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

  it("leaves a single-route model unchanged", async () => {
    const { logger } = await harness();
    const single = models.ImageGenModelId.NANO_BANANA_3;
    expect(models.getImageGenRoutes(single)).toHaveLength(1);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const aimlapi = spyOn(aimlapiProvider, "generateWithAimlapi").mockResolvedValue(
      fail({
        message: tImage("post.errors.externalServiceError", {
        message: "The provider completed without returning any image output (HTTP 500)",
      }),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
    const modelsLab = spyOn(modelsLabProvider, "generateImageWithModelsLab");
    expect((await generate(single, logger)).success).toBe(false);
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

  it("never fails over to a remote unbottled instance (another wallet and price)", async () => {
    const { logger } = await harness();
    const fluxPro = models.ImageGenModelId.FLUX_PRO;
    expect(
      models.getImageGenRoutes(fluxPro).map((route) => route.apiProvider),
    ).toEqual([ApiProvider.MODELSLAB, ApiProvider.UNBOTTLED]);
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      modelsLab: true,
      unbottledSystem: true,
    });
    spyOn(modelsLabProvider, "generateImageWithModelsLab").mockImplementation(
      unavailable,
    );
    const remote = spyOn(unbottledProvider, "generateImageWithUnbottled");
    expect((await generate(fluxPro, logger)).success).toBe(false);
    expect(remote).not.toHaveBeenCalled();
  });
});
