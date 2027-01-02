/**
 * Reference image limits per route (prod 2026-12-15 kXlyMITM7Bu-mUcf): a
 * 33:1 strip went to Seedream on AI/ML API, which answered HTTP 400 "expected
 * the aspect ratio to be between 0.06 and 16.00" and the user read that raw
 * text. Now the bytes are measured before the paid call: the model's next
 * route that accepts the image serves it, otherwise the user gets our own
 * message and nothing is charged.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import * as envAvailability from "../../availability/env-availability";
import { ApiProvider, isModelOptionImageBased } from "../../models/models";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import * as aimlapiProvider from "./providers/aimlapi";
import * as modelsLabProvider from "./providers/modelslab";
import {
  checkReferenceLimits,
  FLUX_3_KLEIN_REFERENCE_LIMITS,
  formatAspectRatio,
  SEEDREAM_REFERENCE_LIMITS,
  VENICE_EDIT_REFERENCE_LIMITS,
  VENICE_QWEN_IMAGE_3_5_REFERENCE_LIMITS,
} from "./reference-limits";
import { ImageGenerationRepository } from "./repository";

describe("Venice edit models", () => {
  const judge = (
    limits: typeof VENICE_EDIT_REFERENCE_LIMITS,
    width: number,
    height: number,
  ): string | null =>
    checkReferenceLimits({ width, height }, limits)?.kind ?? null;

  it("refuses what Venice answered with HTTP 400 and takes what it edited", () => {
    const edit = VENICE_EDIT_REFERENCE_LIMITS;
    expect(judge(edit, 856, 45)).toBe("tooSmall");
    expect(judge(edit, 256, 63)).toBe("tooSmall");
    expect(judge(edit, 64, 64)).toBe("tooFewPixels");
    expect(judge(edit, 256, 64)).toBeNull();
    expect(judge(edit, 2000, 64)).toBeNull();

    const qwen = VENICE_QWEN_IMAGE_3_5_REFERENCE_LIMITS;
    expect(judge(qwen, 520, 64)).toBe("aspectRatio");
    expect(judge(qwen, 64, 576)).toBe("aspectRatio");
    expect(judge(qwen, 512, 64)).toBeNull();
  });
});

afterEach(() => mock.restore());

const PROVIDER_IMAGE = "https://cdn.provider.example.test/out.png";

async function pngDataUri(width: number, height: number): Promise<string> {
  const png = await sharp({
    create: { width, height, channels: 3, background: { r: 1, g: 2, b: 3 } },
  })
    .png()
    .toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

describe("reference limits (pure)", () => {
  it("judges Seedream's documented bounds", () => {
    expect(
      checkReferenceLimits(
        { width: 330, height: 10 },
        SEEDREAM_REFERENCE_LIMITS,
      )?.kind,
    ).toBe("aspectRatio");
    expect(
      checkReferenceLimits(
        { width: 20, height: 400 },
        SEEDREAM_REFERENCE_LIMITS,
      )?.kind,
    ).toBe("aspectRatio");
    // Exactly 16:1 and 1:16 are allowed.
    expect(
      checkReferenceLimits(
        { width: 1600, height: 100 },
        SEEDREAM_REFERENCE_LIMITS,
      ),
    ).toBeNull();
    expect(
      checkReferenceLimits(
        { width: 100, height: 1600 },
        SEEDREAM_REFERENCE_LIMITS,
      ),
    ).toBeNull();
    expect(
      checkReferenceLimits({ width: 14, height: 14 }, SEEDREAM_REFERENCE_LIMITS)
        ?.kind,
    ).toBe("tooSmall");
    expect(
      checkReferenceLimits(
        { width: 7000, height: 6000 },
        SEEDREAM_REFERENCE_LIMITS,
      )?.kind,
    ).toBe("tooLarge");
    expect(
      checkReferenceLimits({ width: 330, height: 10 }, undefined),
    ).toBeNull();
    expect(formatAspectRatio(33.03)).toBe("33:1");
    expect(formatAspectRatio(1 / 16)).toBe("1:16");
  });

  it("knows the smallest picture FLUX.3 Klein takes, in any shape", () => {
    const limits = [];
    for (const route of models.getImageGenRoutes(
      models.ImageGenModelId.FLUX_3_KLEIN,
    )) {
      if (
        isModelOptionImageBased(route) &&
        route.apiProvider === ApiProvider.OPENROUTER
      ) {
        limits.push(route.referenceImageLimits);
      }
    }
    expect(limits).toEqual([FLUX_3_KLEIN_REFERENCE_LIMITS]);
    const judge = (width: number, height: number): string | undefined =>
      checkReferenceLimits({ width, height }, FLUX_3_KLEIN_REFERENCE_LIMITS)
        ?.kind;
    expect(judge(160, 160)).toBe("tooSmall");
    expect(judge(1024, 255)).toBe("tooSmall");
    expect(judge(256, 256)).toBeUndefined();
    expect(judge(9000, 256)).toBeUndefined();
  });

  it("puts the limits on every Seedream route that calls a provider", () => {
    for (const id of [
      models.ImageGenModelId.SEEDREAM_5_5_UNCENSORED,
      models.ImageGenModelId.SEEDREAM_5_5,
    ]) {
      let checked = 0;
      for (const route of models.getImageGenRoutes(id)) {
        if (
          !isModelOptionImageBased(route) ||
          route.apiProvider === ApiProvider.UNBOTTLED
        ) {
          continue;
        }
        checked += 1;
        expect(route.referenceImageLimits).toBe(SEEDREAM_REFERENCE_LIMITS);
      }
      expect(checked).toBeGreaterThan(0);
    }
  });
});

async function harness(): Promise<{
  deduct: ReturnType<typeof spyOn<typeof media, "deductMediaCredits">>;
  releaseCalls: boolean[];
  aimlapi: ReturnType<
    typeof spyOn<typeof aimlapiProvider, "generateWithAimlapi">
  >;
}> {
  spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
    success(undefined),
  );
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    aimlApi: true,
    modelsLab: true,
  });
  const { t: tCredits } = creditsTranslation.scopedT("en-US");
  const releaseCalls: boolean[] = [];
  spyOn(media, "checkMediaBalance").mockImplementation(async () =>
    success({
      tCredits,
      holdId: "hold-reference-limits",
      releaseHold: async (settled = false) => {
        releaseCalls.push(settled);
      },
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
      background: { r: 0, g: 0, b: 9 },
    },
  })
    .png()
    .toBuffer();
  spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
    Object.assign(
      mock(
        async () =>
          new Response(new Uint8Array(png), {
            headers: { "content-type": "image/png" },
          }),
      ),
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
  const aimlapi = spyOn(
    aimlapiProvider,
    "generateWithAimlapi",
  ).mockResolvedValue(success({ imageUrl: PROVIDER_IMAGE }));
  return { deduct, releaseCalls, aimlapi };
}

function run(
  inputMediaUrl: string,
  logger: ReturnType<typeof createEndpointLogger>,
  model: models.ImageGenModelId = models.ImageGenModelId
    .SEEDREAM_5_5_UNCENSORED,
): ReturnType<typeof ImageGenerationRepository.generateImage> {
  const { t } = scopedTranslation.scopedT("en-US");
  return ImageGenerationRepository.generateImage(
    definition.POST.requestSchema.parse({
      model,
      prompt: "Turn the photo into a watercolor",
      inputMediaUrl,
    }),
    {
      isPublic: false,
      id: "22222222-2222-4222-8222-222222222222",
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    },
    "en-US",
    logger,
    t,
    rootlessToolExecutionContext(),
    Platform.AI,
  );
}

describe("reference limits before dispatch", () => {
  it.each([
    {
      model: models.ImageGenModelId.CHROMA,
      message: "chroma does not accept a reference image",
    },
    {
      model: models.ImageGenModelId.QWEN_EDIT,
      message: "Qwen Edit Uncensored isn't available here right now.",
    },
  ])(
    "offers usable editors when $model is offline",
    async ({ model, message }) => {
      const { deduct, aimlapi } = await harness();
      spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
        ...(await envAvailability.getEnvAvailability()),
        veniceAI: false,
        unbottledSystem: false,
      });
      const result = await run(
        await pngDataUri(256, 256),
        createEndpointLogger(false, "en-US"),
        model,
      );
      expect(result.success).toBe(false);
      const refusal = result.success ? "" : result.message;
      expect(refusal).toContain(message);
      expect(refusal).toContain("Seedream 5.5");
      expect(refusal).not.toContain("Z Image Base");
      expect(media.checkMediaBalance).not.toHaveBeenCalled();
      expect(aimlapi).not.toHaveBeenCalled();
      expect(deduct).not.toHaveBeenCalled();
    },
  );

  it("refuses a 33:1 strip on a single-route model before the paid call, counted, not charged", async () => {
    const { deduct, releaseCalls, aimlapi } = await harness();
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info");
    const error = spyOn(logger, "error");
    const result = await run(await pngDataUri(330, 10), logger);
    expect(result.success).toBe(false);
    const message = result.success ? "" : result.message;
    expect(message).toContain("33:1");
    expect(message).toContain("1:16");
    expect(message).toContain("16:1");
    expect(message).not.toContain("0.06");
    expect(result.success ? null : result.expected).toBe(true);
    expect(aimlapi).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(releaseCalls).toEqual([false]);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REFERENCE_IMAGE_OUT_OF_LIMITS,
      expect.objectContaining({
        tool: "generate-image",
        provider: ApiProvider.AIMLAPI,
        violation: "aspectRatio",
        width: 330,
        height: 10,
        aspectRatio: 33,
        servedBy: null,
      }),
    );
    expect(error).not.toHaveBeenCalled();
  });

  it("serves the image on the model's next route that accepts it", async () => {
    const { aimlapi } = await harness();
    const [primary] = models
      .getImageGenRoutes(models.ImageGenModelId.SEEDREAM_5_5_UNCENSORED)
      .filter(isModelOptionImageBased);
    if (!primary) {
      expect(primary).toBeDefined();
      return;
    }
    const accepting = {
      ...primary,
      apiProvider: ApiProvider.MODELSLAB,
      providerModel: "seedream-accepting-test",
      referenceImageLimits: undefined,
    };
    spyOn(models, "getImageGenRoutes").mockReturnValue([primary, accepting]);
    const modelsLab = spyOn(
      modelsLabProvider,
      "generateImageWithModelsLab",
    ).mockResolvedValue(
      success({
        imageUrl: PROVIDER_IMAGE,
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
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info");
    const result = await run(await pngDataUri(330, 10), logger);
    expect(result.success).toBe(true);
    expect(aimlapi).not.toHaveBeenCalled();
    expect(modelsLab).toHaveBeenCalledTimes(1);
    expect(modelsLab.mock.calls[0]?.[0].providerModel).toBe(
      "seedream-accepting-test",
    );
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REFERENCE_IMAGE_OUT_OF_LIMITS,
      expect.objectContaining({
        servedBy: `${ApiProvider.MODELSLAB}:seedream-accepting-test`,
      }),
    );
  });

  it("passes a reference inside the limits to the provider unchanged", async () => {
    const { aimlapi } = await harness();
    const logger = createEndpointLogger(false, "en-US");
    const reference = await pngDataUri(64, 32);
    const result = await run(reference, logger);
    expect(result.success).toBe(true);
    expect(aimlapi).toHaveBeenCalledTimes(1);
    expect(aimlapi.mock.calls[0]?.[0].inputMediaUrl).toBe(reference);
  });
});
